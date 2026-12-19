// The ribbon is a twisted tube with a reflective surface, shaded in real time.
// The local WebP uses the same mesh and studio lighting when WebGL is unavailable.
(() => {
  const section = $('.exhibit'),
    area = $('#studio-scene'),
    canvas = $('#glass-loop');
  const choices = $$('[data-scene]'),
    objects = $$('[data-subject]');
  let index = 0,
    xStart,
    yStart,
    lastSwipe = 0;
  function show(i) {
    index = (i + choices.length) % choices.length;
    section.dataset.view = choices[index].dataset.scene;
    choices.forEach((button, j) => {
      const active = j === index;
      button.setAttribute('aria-pressed', String(active));
      objects[j].inert = !active;
      objects[j].setAttribute('aria-hidden', String(!active));
      objects[j].classList.toggle('in-frame', active);
    });
  }
  choices.forEach((button, j) => {
    button.onclick = () => show(j);
    button.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      show(j + (e.key === 'ArrowRight' ? 1 : -1));
      choices[index].focus({ preventScroll: true });
    };
  });
  area.addEventListener(
    'touchstart',
    (e) => {
      xStart = null;
      if (e.touches.length !== 1) return;
      xStart = e.touches[0].clientX;
      yStart = e.touches[0].clientY;
    },
    { passive: true },
  );
  area.addEventListener(
    'touchend',
    (e) => {
      if (xStart == null) return;
      const dx = e.changedTouches[0].clientX - xStart,
        dy = e.changedTouches[0].clientY - yStart;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        show(index - Math.sign(dx));
        lastSwipe = performance.now();
      }
      xStart = null;
    },
    { passive: true },
  );
  area.addEventListener(
    'click',
    (e) => {
      if (lastSwipe && performance.now() - lastSwipe < 400) e.preventDefault();
    },
    true,
  );

  let gl,
    program,
    locations,
    drawSize = 0,
    broken = false;
  const vertex = `#version 300 es
precision highp float;
uniform float t;
uniform vec2 look;
in vec2 uv;
out vec3 normal;
out vec3 position;
out vec2 angle;
mat2 rotate2(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 form(float u,float v){
 float a=t*.28, pulse=sin(3.*u+a);
 vec2 dir=vec2(cos(u),sin(u));
 vec2 section=vec2(cos(v),sin(v));
 section=section*inversesqrt(.38+.62*section*section);
 section=rotate2(1.5*u-.45+.48*sin(2.*u+a*.7)+t*.065)*(section*vec2(.154,.067));
 float radius=.747+.056*pulse+.032*cos(2.*u-a*.56)+section.x;
 vec3 p=vec3(dir*vec2(1.073,.916)*radius,.22*sin(u*2.+a*.48)+section.y);
 p.y+=.112*cos(u+.4);
 p.xz=rotate2(-.13+look.x*.18+.08*sin(a*.5))*p.xz;
 p.yz=rotate2(-.13+look.y*.16+.11*cos(a*.48))*p.yz;
 return p;
}
void main(){
 float u=uv.x,v=uv.y,e=.0016;
 vec3 p=form(u,v);
 vec3 du=form(u+e,v)-form(u-e,v), dv=form(u,v+e)-form(u,v-e);
 normal=normalize(cross(du,dv));
 angle=uv; position=p;
 gl_Position=vec4(p.x*.83,p.y*.90,-.51*p.z,1.-p.z*.128);
}
`;
  const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec3 position;
in vec2 angle;
uniform float t;
uniform vec2 look;
uniform float daylight;
out vec4 fragColor;
float panel(float a,float size,float blur){
 return 1.-smoothstep(size,size+blur,abs(a));
}
void main(){
 vec3 n=normalize(normal);
 vec3 v=normalize(vec3(0.,.0,7.)-position);
 vec3 r=reflect(-v,n);
 float a=angle.x,b=angle.y;
 float sweep=sin(a*2.+t*.38+look.x*.4);
 float iris=clamp(.50+.48*cos(a-.12+t*.075)+.2*sin(r.z*3.+sweep*3.),0.,1.);
 vec3 deep=mix(vec3(.085,.018,.215),vec3(.016,.046,.255),iris);
 vec3 mid=mix(vec3(.47,.128,.976),vec3(.1,.33,1.),iris);
 vec3 bright=mix(vec3(.89,.48,1.),vec3(.22,.91,1.),iris);
 float edge=pow(1.-abs(dot(n,v)),2.1);
 float shift=.13*sweep+.14*sin(3.*a+t*.35);
 float env=r.y+.33*r.x+.13*r.z+shift;
 float band=abs(cos(2.*b+.33*sweep));
 vec3 c=mix(deep,mid,.16+.25*band+.19*r.y);
 c+=bright*(.3*pow(abs(r.x),4.)+.42*pow(abs(r.y),3.));
 c+=mid*.34*panel(env-.36,.09,.29);
 c+=mix(bright,vec3(1.),.35)*.78*panel(env-.41,.014,.08);
 c+=bright*.59*panel(r.z+.05+r.x*.24+shift,.046,.36);
 c+=mix(bright,vec3(.98,.98,1.),.7)*.92*panel(r.z+.10+r.x*.24+shift,.012,.036);
 c+=vec3(.32,.26,.75)*panel(env+.58,.052,.085);
 c+=bright*.72*panel(env+.60,.006,.033);
 c+=vec3(.72,.84,1.)*pow(max(dot(r,normalize(vec3(-.7,.5,.5))),0.),20.);
 c+=mid*.4*pow(abs(sin(4.*b)),14.);
 c=mix(c,bright,.38*edge)+.43*edge;
 c+=vec3(.08,.09,.11)*daylight;
 fragColor=vec4(c*.88,1.);
}
`;
  function setup() {
    if (broken || paused || navigator.connection?.saveData) return false;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        depth: true,
        powerPreference: 'low-power',
      });
      if (!gl) {
        broken = true;
        return false;
      }
      program = gl.createProgram();
      for (const [type, code] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, code);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        broken = true;
        return false;
      }
      gl.useProgram(program);
      const steps = 220,
        sides = 44,
        points = [],
        faces = [];
      for (let i = 0; i <= steps; i++)
        for (let j = 0; j <= sides; j++) {
          points.push((i * 2 * Math.PI) / steps, (j * 2 * Math.PI) / sides);
          const k = i * (sides + 1) + j,
            n = k + sides + 1;
          if (i < steps && j < sides) faces.push(k, n, k + 1, n, n + 1, k + 1);
        }
      drawSize = faces.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
      const attr = gl.getAttribLocation(program, 'uv');
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
      gl.enable(gl.DEPTH_TEST);
      locations = ['t', 'look', 'daylight'].map((n) => gl.getUniformLocation(program, n));
      size();
      return true;
    } catch {
      broken = true;
      return false;
    }
  }
  function size() {
    if (!gl || broken) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.65, 1180 / Math.max(1, canvas.clientWidth));
    canvas.width = Math.floor(canvas.clientWidth * ratio);
    canvas.height = Math.floor(canvas.clientHeight * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    broken = true;
    canvas.parentElement.classList.remove('live');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    gl = null;
    broken = false;
    resetScene();
  });
  new ResizeObserver(() => {
    size();
    resetScene();
  }).observe(canvas.parentElement);
  stage.addEventListener('studio-frame', () => {
    if (paused || broken) {
      canvas.parentElement.classList.remove('live');
      return;
    }
    if (!gl && !setup()) return;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(locations[0], time);
    gl.uniform2f(locations[1], mx, my);
    gl.uniform1f(locations[2], html.dataset.theme === 'light' ? 1 : 0);
    gl.drawElements(gl.TRIANGLES, drawSize, gl.UNSIGNED_SHORT, 0);
    if (!canvas.parentElement.classList.contains('live')) canvas.parentElement.classList.add('live');
  });
})();

// Keep example choices local to this visit. Visitors can remove each before sharing the brief.
(() => {
  const refs = new Map(),
    section = $('#references'),
    choices = $('#reference-list');
  function draw() {
    choices.replaceChildren();
    section.hidden = refs.size === 0;
    for (const [key, item] of refs) {
      const li = add(choices, 'li');
      const img = add(li, 'img');
      img.src = item.photo;
      img.alt = '';
      const text = add(li, 'div');
      add(text, 'small', '', item.type);
      add(text, 'b', '', item.name);
      const b = add(li, 'button', 'iconbtn');
      b.type = 'button';
      b.setAttribute('aria-label', 'Remove ' + item.name + ' from brief');
      b.innerHTML = symbol('close');
      b.onclick = () => {
        refs.delete(key);
        draw();
        ($('button', choices) || $('#contact input[name=client]')).focus({ preventScroll: true });
      };
    }
  }
  window.addWorkReference = (item) => {
    if (!$('#assistant').hidden) $('#closebot').click();
    refs.set(item.type + '-' + item.id, item);
    draw();
    const select = $$('#service-options input').find((input) => input.value === item.service);
    if (select) {
      select.checked = true;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'center', behavior: paused ? 'instant' : 'smooth' });
  };
  window.workReferenceText = (omitName = '') => {
    const selected = Array.from(refs.values()).filter((item) => item.name !== omitName);
    return selected.length
      ? 'Portfolio references\n' +
          selected.map((item) => '• ' + item.type + ' — ' + item.description).join('\n')
      : '';
  };
  $('#project-reference').onclick = () => {
    const chosen = results[current];
    viewer.close();
    window.addWorkReference({
      id: chosen.id,
      name: chosen.name,
      photo: 'assets/projects/' + chosen.id + '.webp',
      service: chosen.id === 'admin' ? 'Web app' : 'Website development',
      type: chosen.id === 'admin' ? 'App' : 'Website',
      description: chosen.name,
    });
  };
})();

// Reserve the space occupied by the hosting platform's lower-right toolbar.
if (location.hostname.endsWith('.chatgpt.site')) html.classList.add('host-toolbar');
