import * as TSL from "three/tsl";
import * as THREE from "three/webgpu";
import { GBuffer } from "./GBuffer";
import { RenderList } from "./RenderList";

export class LightingPass {
  outputNode: THREE.Node<"vec4">;

  constructor(
    private _g: GBuffer,
    private _list: RenderList,
  ) {
    this.outputNode = TSL.Fn(() => {
      const gDiffuse = this._g.diffuse;
      const gPosition = this._g.position;
      const gNormal = this._g.normal;
      const lights = this._list.lights;

      // Phong lighting
      const diffuse = TSL.vec3(0);

      TSL.Loop(lights.count, ({ i }) => {
        const lightMatrix = lights.uniforms.element(i);

        const lightPosition = TSL.vec3(
          lightMatrix.element(3).element(0),
          lightMatrix.element(3).element(1),
          lightMatrix.element(3).element(2),
        );
        const lightColor = TSL.vec3(1, 0, 1);

        const position = gPosition;
        const normal = gNormal;

        const lightDir = TSL.normalize(lightPosition.sub(position));

        const diffuseFactor = TSL.max(TSL.dot(normal, lightDir), 0);

        diffuse.addAssign(TSL.mul(diffuseFactor, lightColor));
      });

      return TSL.vec4(diffuse, 1);
    })();
  }
}
