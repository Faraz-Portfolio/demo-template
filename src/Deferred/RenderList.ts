import * as TSL from "three/tsl";
import * as THREE from "three/webgpu";

export class RenderList {
  private _meshes: THREE.Mesh[] = [];
  private _lights: THREE.Light[] = [];
  private _lightUniforms: THREE.UniformArrayNode<"mat4">;

  constructor(private _scene: THREE.Scene) {
    this._scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        this._meshes.push(object);
      } else if (object instanceof THREE.Light) {
        this._lights.push(object);
      }
    });

    const mats = this._lights.map((l) => {
      l.updateMatrixWorld();
      return l.matrixWorld.clone();
    });
    this._lightUniforms = TSL.uniformArray(
      mats.length <= 0 ? [new THREE.Matrix4()] : mats,
    );
  }

  get lights() {
    return {
      uniforms: this._lightUniforms,
      count: this._lights.length,
    };
  }
}
