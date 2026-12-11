"""Create a small visual-only STL from the Artec Group plaster cast source.

One-off tooling: numpy==2.3.5 and fast-simplification==0.2.0.
The derived mesh is for the public demo hero, never for clinical use.
"""

from pathlib import Path
import struct
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / ".tools/mesh-simplifier"))
import numpy as np
import fast_simplification


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "brand/models/originals/Plaster cast of teeth.stl"
OUTPUT = ROOT / "frontend/public/models/plaster-cast-hero.stl"


def main() -> None:
    data = np.memmap(SOURCE, dtype=np.uint8, mode="r")
    count = int(np.frombuffer(data[80:84], dtype="<u4")[0])
    if len(data) != 84 + count * 50:
        raise ValueError("Invalid binary STL length")
    facets = np.ndarray((count,), dtype=np.dtype([("normal", "<f4", 3), ("vertices", "<f4", (3, 3)), ("attribute", "<u2")]), buffer=data, offset=84)
    points, inverse = np.unique(facets["vertices"].reshape(-1, 3), axis=0, return_inverse=True)
    faces = inverse.reshape(-1, 3).astype(np.int32)
    del inverse, facets, data
    points_out, faces_out = fast_simplification.simplify(points, faces, 0.95)
    p = points_out[faces_out]
    normals = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0])
    lengths = np.linalg.norm(normals, axis=1)
    normals /= np.maximum(lengths[:, None], 1e-12)
    packed = np.zeros(len(faces_out), dtype=np.dtype([("normal", "<f4", 3), ("vertices", "<f4", (3, 3)), ("attribute", "<u2")]))
    packed["normal"] = normals
    packed["vertices"] = p
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("wb") as target:
        target.write(b"Artec Group CC BY 3.0 - display simplification".ljust(80, b" "))
        target.write(struct.pack("<I", len(packed)))
        target.write(packed.tobytes())
    print(f"{count} -> {len(packed)} triangles; {OUTPUT.stat().st_size} bytes")


if __name__ == "__main__":
    main()
