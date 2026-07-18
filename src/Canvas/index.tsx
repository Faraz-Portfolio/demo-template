import { Plane } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  PropsWithChildren,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import * as THREE from "three/webgpu";

export function Html({ children }: PropsWithChildren) {
  const [thisRootEl] = useState(document.createElement("div"));
  const tex = useMemo(() => new THREE.HTMLTexture(thisRootEl), [thisRootEl]);
  const canvas = useThree((state) => state.gl.domElement);

  const planeRef = useRef<THREE.Mesh>(null!);
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const ndcPos = useMemo(() => new THREE.Vector3(), []);

  useLayoutEffect(() => {
    thisRootEl.style.position = "fixed";
    thisRootEl.style.top = "0";
    thisRootEl.style.left = "0";
    thisRootEl.style.width = "100px";
    thisRootEl.style.height = "100px";
    thisRootEl.style.transformOrigin = "center center";
    thisRootEl.style.zIndex = "9999";

    const host = canvas.parentElement ?? document.body;
    host.appendChild(thisRootEl);

    const thisRoot = createRoot(thisRootEl);
    thisRoot.render(<>{children}</>);

    return () => {
      thisRoot.unmount();
      thisRootEl.remove();
    };
  }, [canvas, children, thisRootEl]);

  useFrame((state) => {
    if (!thisRootEl.isConnected || !planeRef.current) return;

    const camera = state.camera;
    planeRef.current.updateWorldMatrix(true, false);
    worldPos.setFromMatrixPosition(planeRef.current.matrixWorld);
    ndcPos.copy(worldPos).project(camera);

    // Hide the element when projected behind the camera clip space.
    const visible = ndcPos.z > -1 && ndcPos.z < 1;
    if (!visible) {
      if (thisRootEl.style.display !== "none")
        thisRootEl.style.display = "none";
      return;
    }

    if (thisRootEl.style.display === "none") thisRootEl.style.display = "block";

    const rect = canvas.getBoundingClientRect();
    const x = rect.left + (ndcPos.x * 0.5 + 0.5) * state.size.width;
    const y = rect.top + (-ndcPos.y * 0.5 + 0.5) * state.size.height;

    let scale = 1;
    if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const persp = camera as THREE.PerspectiveCamera;
      const distance = worldPos.distanceTo(persp.position);
      const fov = THREE.MathUtils.degToRad(persp.fov);
      const worldHeight = 2 * Math.tan(fov / 2) * distance;
      const pixelsPerUnit = state.size.height / worldHeight;
      scale = pixelsPerUnit / 100;
    } else if ((camera as THREE.OrthographicCamera).isOrthographicCamera) {
      const ortho = camera as THREE.OrthographicCamera;
      const worldHeight = (ortho.top - ortho.bottom) / ortho.zoom;
      const pixelsPerUnit = state.size.height / worldHeight;
      scale = pixelsPerUnit / 100;
    }

    const transformStr = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
    if (transformStr !== thisRootEl.dataset.lastTransform) {
      thisRootEl.style.transform = transformStr;
      thisRootEl.dataset.lastTransform = transformStr;
    }
  });

  return (
    <Plane ref={planeRef}>
      <meshBasicMaterial map={tex} />
    </Plane>
  );
}
