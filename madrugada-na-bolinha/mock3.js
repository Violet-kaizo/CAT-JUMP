/* THREE falso para testar a lógica sem WebGL */
(()=>{
  function any(){
    const f=function(){};
    return new Proxy(f,{
      get(t,k){
        if(k===Symbol.toPrimitive)return()=>0;
        if(typeof k==='symbol'||k==='then')return undefined;
        if(!(k in t))t[k]=any();
        return t[k];
      },
      set(t,k,v){t[k]=v;return true},
      apply(){return any()},
      construct(){return any()}
    });
  }
  function wrap(o){
    return new Proxy(o,{get(t,k){
      if(k in t)return t[k];
      if(typeof k==='symbol'||k==='then')return undefined;
      return t[k]=any();
    }});
  }
  class V3{
    constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
    set(x,y,z){this.x=x;this.y=y;this.z=z===undefined?x:z;return this}
    setScalar(k){this.x=this.y=this.z=k;return this}
    copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this}
    clone(){return new V3(this.x,this.y,this.z)}
    sub(){return this}add(){return this}addScaledVector(){return this}normalize(){return this}multiplyScalar(){return this}
    length(){return Math.hypot(this.x,this.y,this.z)}
  }
  class O3{
    constructor(){this.position=new V3();this.rotation=new V3();this.scale=new V3(1,1,1);this.children=[];this.visible=true;this.parent=null}
    add(...c){for(const o of c){if(o.parent&&o.parent.children){const i=o.parent.children.indexOf(o);if(i>=0)o.parent.children.splice(i,1)}o.parent=this;this.children.push(o)}return this}
    remove(...c){for(const o of c){const i=this.children.indexOf(o);if(i>=0){this.children.splice(i,1);o.parent=null}}return this}
    traverse(fn){fn(this);this.children.forEach(c=>c&&c.traverse&&c.traverse(fn))}
    lookAt(){}
    updateMatrixWorld(){}
  }
  const OBJ=new Set(['Group','Scene','Mesh','Sprite','PointLight','SpotLight','AmbientLight','PerspectiveCamera','Object3D']);
  function make(name){
    if(name==='Vector3')return class{constructor(x,y,z){return wrap(new V3(x,y,z))}};
    if(OBJ.has(name))return class extends O3{
      constructor(a,b,c,d){
        super();this.type=name;
        if(name==='Mesh'){this.geometry=a;this.material=b;this.isMesh=true}
        if(name==='PointLight'||name==='SpotLight'){this.color={setHex(){}};this.intensity=b===undefined?1:b}
        if(name==='SpotLight'){this.target=new O3();this.shadow={mapSize:new V3(),camera:{}}}
        if(name==='PerspectiveCamera'){this.aspect=1}
        return wrap(this);
      }
    };
    return class{
      constructor(a){
        if(a&&typeof a==='object'&&Object.getPrototypeOf(a)===Object.prototype)Object.assign(this,a);
        return wrap(this);
      }
    };
  }
  const cache={};
  window.THREE=new Proxy({},{get(t,k){
    if(typeof k==='symbol')return undefined;
    if(!(k in cache))cache[k]=make(k);
    return cache[k];
  }});
  /* relógio e quadros manuais */
  let fakeNow=1000,cb=null;
  window.requestAnimationFrame=f=>{cb=f;return 1};
  window.__step=(n,dt)=>{
    dt=dt||.05;
    for(let i=0;i<n;i++){fakeNow+=dt*1000;const f=cb;cb=null;if(f)f(fakeNow)}
  };
})();
