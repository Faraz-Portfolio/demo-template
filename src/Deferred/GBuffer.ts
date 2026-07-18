import * as TSL from "three/tsl";
import * as THREE from "three/webgpu";

export class GBuffer {
  private _pass: THREE.PassNode;

  constructor(
    scene: THREE.Scene,
    camera: THREE.Camera,
    private _gl: THREE.WebGPURenderer,
  ) {
    const mrt = TSL.mrt({
      output: TSL.output,
      diffuse: TSL.diffuseColor,
      normal: TSL.packNormalToRGB(TSL.normalView),
      position: TSL.positionView,
    });
    this._pass = TSL.pass(scene, camera);
    this._pass.setMRT(mrt);

    const diffuseTexture = this._pass.getTexture("diffuse");
    diffuseTexture.type = THREE.UnsignedByteType;

    const normalTexture = this._pass.getTexture("normal");
    normalTexture.type = THREE.UnsignedByteType;

    const positionTexture = this._pass.getTexture("position");
    // positionTexture.type = THREE.Float;

    this._pass.getTextureNode("diffuse").toInspector("GBuffer Diffuse");
    this._pass.getTextureNode("normal").toInspector("GBuffer Normal");
    this._pass.getTextureNode("position").toInspector("GBuffer Position");
  }

  get diffuse() {
    return this._pass.getTextureNode("diffuse");
  }

  get normal() {
    return this._pass.getTextureNode("normal");
  }

  get position() {
    return this._pass.getTextureNode("position");
  }

  dispose() {
    this._pass.dispose();
  }
}
