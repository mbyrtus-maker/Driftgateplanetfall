//@src 16zzzzr_camrel.js
// ============================================================ Planetfall: camera-relative drawing on the surface (24 Nov 2026)
// The user kept seeing the market pad at Varkesh Hold flicker from a few kilometres. The cause was arithmetic, not the model: the
// surface sits 200 km down (PF.Y), and the mesh shader multiplied world positions of about -200,000 m by a view matrix carrying the
// camera's own -196,000 m in 32-bit floats. What survives of that cancellation is a depth good to a few metres at 4 km, so a deck's
// top and its underside four metres below took turns in front. The terrain already drew relative to the camera; now every mesh does
// on the surface too: the view-projection goes up without the camera's translation, and each model matrix with the camera's position
// taken off (in double precision, on the CPU). Depth at 4 km is good to about half a metre again. Space is unchanged.
let CAMREL=false;const CRM=new Float32Array(16),CRV=new Float32Array(16);let CRVP=new Float32Array(16);
function crM(m){if(!CAMREL)return m;for(let i=0;i<16;i++)CRM[i]=m[i];CRM[12]=m[12]-cam.x;CRM[13]=m[13]-cam.y;CRM[14]=m[14]-cam.z;return CRM}
{const o=useMesh;useMesh=function(){const r=o.apply(this,arguments);CAMREL=false;try{if(W&&cam.y<PF.Y/2&&typeof Pm!=='undefined'&&V){for(let i=0;i<16;i++)CRV[i]=V[i];CRV[12]=CRV[13]=CRV[14]=0;CRVP=mMul(CRVP,Pm,CRV)||CRVP;G.uniformMatrix4fv(PM.u.uVP,false,CRVP);CAMREL=true}}catch(e){CAMREL=false}return r}}
{const o=drawMesh;drawMesh=function(m,model){if(CAMREL)arguments[1]=crM(model);return o.apply(this,arguments)}}
{const o=drawMeshRange;drawMeshRange=function(m,model){if(CAMREL)arguments[1]=crM(model);return o.apply(this,arguments)}}
