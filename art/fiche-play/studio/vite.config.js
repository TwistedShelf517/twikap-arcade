const R='/home/claude/twistedshelf517/twikap-arcade';
export default { root:'/home/claude/fiche/studio', publicDir:R+'/site', server:{ fs:{ allow:['/home/claude'] } }, cacheDir:'/tmp/vite-studio',
  resolve:{ alias:[ {find:/^three$/,replacement:R+'/node_modules/three/build/three.module.js'}, {find:/^three\/examples\/jsm\/(.*)/,replacement:R+'/node_modules/three/examples/jsm/$1'}, {find:'@page',replacement:R+'/site-src/page'}, {find:'@pol',replacement:R+'/app/src/polices'} ] } };
