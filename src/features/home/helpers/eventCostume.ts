import { Mesh, MeshStandardMaterial, type Object3D, Vector3 } from 'three';
import type { EventCostume } from '../../../domain/eventEmotes';

/** Apply fabric and piping in bind-pose coordinates so the cloth follows the torso animation. */
export function dressForEvent(scene: Object3D, costume: EventCostume) {
  const torso = scene.getObjectByName('Torso');
  if (!(torso instanceof Mesh) || !(torso.material instanceof MeshStandardMaterial)) return;
  torso.geometry.computeBoundingBox();
  const bounds = torso.geometry.boundingBox;
  if (!bounds) return;
  const original = torso.material;
  const fabric = original.clone();
  const size = bounds.getSize(new Vector3()).max(new Vector3(.001, .001, .001));
  fabric.customProgramCacheKey = () => 'donke-event-' + costume;
  fabric.onBeforeCompile = shader => {
    shader.uniforms.clothMin = { value: bounds.min };
    shader.uniforms.clothSize = { value: size };
    shader.vertexShader = 'uniform vec3 clothMin, clothSize; varying vec2 clothUV;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nclothUV = ((position - clothMin)/clothSize).xy;');
    const hem = costume === 'mantle'
      ? 'clothUV.y - (0.48 + 0.38 * abs(clothUV.x - 0.5))'
      : '0.14 - abs(clothUV.y - 0.16 - 0.70 * clothUV.x)';
    shader.fragmentShader = 'varying vec2 clothUV;\n' + shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
       float hem = ${hem};
       vec3 cloth = mix(vec3(0.085,0.045,0.24), diffuseColor.rgb * 0.6, 0.45);
       vec3 trim = mix(vec3(0.94,0.61,0.19), cloth, smoothstep(0.014,0.028,hem));
       diffuseColor.rgb = mix(diffuseColor.rgb,trim,smoothstep(-0.006,0.006,hem));`);
  };
  torso.material = fabric;
  return () => { torso.material = original; fabric.dispose(); };
}
