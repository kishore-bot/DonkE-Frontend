import { Mesh, MeshStandardMaterial, type Object3D, Vector3 } from 'three';
import type { EventCostume } from '../../../domain/eventEmotes';

const garments: Record<EventCostume, readonly [shape: string, cloth: string, edge: string]> = {
  mantle: ['clothUV.y - (0.48 + 0.38 * abs(clothUV.x - 0.5))', '0.085,0.045,0.24', '0.94,0.61,0.19'],
  sash: ['0.14 - abs(clothUV.y - 0.16 - 0.70 * clothUV.x)', '0.085,0.045,0.24', '0.94,0.61,0.19'],
  forgeguard: ['max(0.18 - abs(clothUV.x - 0.71 + 0.31 * clothUV.y), clothUV.y - 0.73)', '0.32,0.018,0.025', '0.95,0.32,0.13'],
  starweave: ['max(0.24 - abs(clothUV.x - 0.5), 0.18 - clothUV.y)', '0.012,0.115,0.23', '0.53,0.83,0.94'],
  pearlguard: ['0.22 - abs(clothUV.y - (0.69 - 0.64 * abs(clothUV.x - 0.5)))', '0.70,0.82,0.85', '0.04,0.44,0.47'],
  nightcoat: ['max(0.20 - abs(clothUV.x + clothUV.y * 0.57 - 0.85), 0.12 - abs(clothUV.y - 0.27))', '0.026,0.015,0.05', '0.75,0.48,0.23'],
};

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
    const [hem, cloth, edge] = garments[costume];
    shader.fragmentShader = 'varying vec2 clothUV;\n' + shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
       float hem = ${hem};
       vec3 cloth = mix(vec3(${cloth}), diffuseColor.rgb * 0.6, 0.34);
       vec3 trim = mix(vec3(${edge}), cloth, smoothstep(0.014,0.028,hem));
       diffuseColor.rgb = mix(diffuseColor.rgb,trim,smoothstep(-0.006,0.006,hem));`);
  };
  torso.material = fabric;
  return () => { torso.material = original; fabric.dispose(); };
}
