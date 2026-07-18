import * as THREE from "three/webgpu";
import { GBuffer } from "./GBuffer";
import { LightingPass } from "./LightingPass";
import { RenderList } from "./RenderList";

export class DefarredRenderer {
  private _pipeline: THREE.RenderPipeline;
  private _gbuffer: GBuffer;
  private _renderList: RenderList;
  private _lightingPass: LightingPass;

  constructor(
    private _gl: THREE.WebGPURenderer,
    private _scene: THREE.Scene,
    private _camera: THREE.Camera,
  ) {
    this._pipeline = new THREE.RenderPipeline(this._gl);
    this._gbuffer = new GBuffer(this._scene, this._camera, this._gl);
    this._renderList = new RenderList(this._scene);
    this._lightingPass = new LightingPass(this._gbuffer, this._renderList);

    this._pipeline.outputNode = this._lightingPass.outputNode;
  }

  render() {
    this._pipeline.render();
  }

  dispose() {
    this._pipeline.dispose();
    this._gbuffer.dispose();
  }
}
