"""Dựng product.glb: hộp mở nắp với board thật. Cần thêm trimesh.
Chạy: python glb.py <board.glb xuất từ KiCad cho devkit/>"""
import sys
import numpy as np
import trimesh
import enclosure as e
import render as r

canh = trimesh.Scene()
quay = np.array([[1, 0, 0], [0, -1, 0], [0, 0, 1]]) / 1000     # y của hộp hướng xuống, glTF dùng mét
bo = [e.make_plate()] + [m for m, _ in r.opened if m is not r.p["PCB"] and m is not r.p["L1"]]
mau = [(170, 175, 182)] + [c for m, c in r.opened if m is not r.p["PCB"] and m is not r.p["L1"]]
for m, c in zip(bo, mau):
    me = m.to_mesh()
    vat = trimesh.visual.material.PBRMaterial(baseColorFactor=[*c, 255], metallicFactor=0.0, roughnessFactor=0.7)
    canh.add_geometry(trimesh.Trimesh(np.asarray(me.vert_properties)[:, :3] @ quay, np.asarray(me.tri_verts)[:, ::-1],
                                      process=False, visual=trimesh.visual.TextureVisuals(material=vat)))
board = trimesh.load(sys.argv[1])
# KiCad xuất y lên, gốc ở gốc bản vẽ; board devkit/ lệch (-19, -15) so với toạ độ board của enclosure.py
board.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, [1, 0, 0]))
board.apply_translation(np.array([e.OFF_X - 119, 65 - e.OFF_Y, e.PCB_Z]) / 1000)
for ten in board.graph.nodes_geometry:
    t, g = board.graph[ten]
    canh.add_geometry(board.geometry[g], transform=t)
(x0, y0, _), (x1, y1, _) = canh.bounds
assert x1 - x0 < 0.09 and y1 - y0 < 0.17, f"board lệch khỏi hộp: {canh.extents * 1000}"
canh.export(e.HERE + "/product.glb")
print("product.glb", np.round(canh.extents * 1000, 1))
