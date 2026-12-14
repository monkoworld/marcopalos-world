import bpy, bmesh, math, random, sys, json, os
from mathutils import Vector, Euler
from bpy_extras.object_utils import world_to_camera_view

OUT=sys.argv[1]; RW=int(sys.argv[2]); RH=int(sys.argv[3]); SAMPLES=int(sys.argv[4]); MASK=len(sys.argv)>5 and sys.argv[5]=='mask'
TEX=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tex')
SITE='/home/claude/marcopalos-world/'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene

# ---------------- materials ----------------
def mat(name, color=(0.9,0.9,0.9), rough=0.6, metal=0.0, img=None, scale=1.0, bump=0.0, proj='BOX'):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if img:
        tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,scale,scale)
        it=nt.nodes.new('ShaderNodeTexImage'); it.image=bpy.data.images.load(os.path.join(TEX,img)); it.projection=proj; it.projection_blend=.2
        nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'],it.inputs['Vector']); nt.links.new(it.outputs['Color'],b.inputs['Base Color'])
    if bump:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=40; n.inputs['Detail'].default_value=8
        bm=nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value=bump
        nt.links.new(n.outputs['Fac'],bm.inputs['Height']); nt.links.new(bm.outputs['Normal'],b.inputs['Normal'])
    m['role']='base'; return m

M={}
M['plaster']=mat('plaster',(0.93,0.915,0.885),0.92,bump=0.025)
M['trim']=mat('trim',(0.95,0.94,0.91),0.45)
M['tile']=mat('tile',img='tile.png',rough=0.32,scale=1.0,proj='FLAT')
M['patio']=mat('patio',img='tile.png',rough=0.55,scale=1.0,proj='FLAT')
M['wood']=mat('wood',img='wood.png',rough=0.5,scale=1.4)
M['dark']=mat('darkwood',img='darkwood.png',rough=0.45,scale=1.4)
M['brass']=mat('brass',(0.75,0.58,0.32),0.28,1.0)
M['black']=mat('black',(0.02,0.02,0.02),0.35)
M['cream']=mat('cream',(0.88,0.84,0.77),0.85)
M['linen']=mat('linen',(0.9,0.87,0.82),0.95,bump=0.05)
M['stone']=mat('stone',(0.86,0.8,0.71),0.85,bump=0.15)
M['terracotta']=mat('terracotta',(0.6,0.32,0.2),0.85,bump=0.1)
M['leafy']=mat('hedge',(0.12,0.2,0.07),0.8,bump=0.6)
M['trunk']=mat('trunk',(0.42,0.36,0.29),0.95,bump=0.5)
M['hill']=mat('hill',(0.3,0.4,0.27),1.0)
M['ceramic']=mat('ceramic',(0.92,0.9,0.86),0.2)
M['coffee']=mat('coffee',(0.12,0.06,0.03),0.1)
M['guitar']=mat('guitar',(0.62,0.37,0.17),0.25)
M['vinyl']=mat('vinyl',(0.01,0.01,0.01),0.18)
M['steel']=mat('steel',(0.7,0.7,0.68),0.3,1.0)
# accent (white here; the site tints it per song)
M['accent']=mat('accent',(0.86,0.85,0.83),0.85); M['accent']['role']='accent'
M['petal']=mat('petal',(0.9,0.88,0.86),0.6); M['petal']['role']='accent'
# glass that lets light through cleanly
g=bpy.data.materials.new('glass'); g.use_nodes=True; nt=g.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
tr=nt.nodes.new('ShaderNodeBsdfTransparent'); gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=0.02
mx=nt.nodes.new('ShaderNodeMixShader'); mx.inputs['Fac'].default_value=0.12
nt.links.new(tr.outputs[0],mx.inputs[1]); nt.links.new(gl.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],nt.nodes['Material Output'].inputs['Surface']); g['role']='glass'; M['glass']=g
# sheer curtain: light passes through and glows
c=bpy.data.materials.new('sheer'); c.use_nodes=True; nt=c.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tl=nt.nodes.new('ShaderNodeBsdfTranslucent'); tl.inputs['Color'].default_value=(1,0.98,0.95,1)
df=nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value=(0.95,0.94,0.92,1)
m1=nt.nodes.new('ShaderNodeMixShader'); m1.inputs['Fac'].default_value=0.45; nt.links.new(tl.outputs[0],m1.inputs[1]); nt.links.new(df.outputs[0],m1.inputs[2])
m2=nt.nodes.new('ShaderNodeMixShader'); m2.inputs['Fac'].default_value=0.72; nt.links.new(tr.outputs[0],m2.inputs[1]); nt.links.new(m1.outputs[0],m2.inputs[2])
nt.links.new(m2.outputs[0],nt.nodes['Material Output'].inputs['Surface']); c['role']='curtain'; M['sheer']=c
# leaves with alpha
def alphamat(name,img,tint=(1,1,1)):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    it=nt.nodes.new('ShaderNodeTexImage'); it.image=bpy.data.images.load(os.path.join(TEX,img))
    nt.links.new(it.outputs['Color'],b.inputs['Base Color']); nt.links.new(it.outputs['Alpha'],b.inputs['Alpha']); b.inputs['Roughness'].default_value=0.6
    try: b.inputs['Subsurface Weight'].default_value=0.0
    except: pass
    m['role']='base'; return m
M['frond']=alphamat('frond','frond.png')
def imgmat(name,path,rough=0.6):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    it=nt.nodes.new('ShaderNodeTexImage'); it.image=bpy.data.images.load(path); nt.links.new(it.outputs['Color'],b.inputs['Base Color']); m['role']='base'; return m

# ---------------- geometry helpers ----------------
def obj(me,name,m,loc=(0,0,0),rot=(0,0,0),bevel=0.0,smooth=False):
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    o.data.materials.append(m)
    if bevel>0:
        bv=o.modifiers.new('bv','BEVEL'); bv.width=bevel; bv.segments=3; bv.limit_method='ANGLE'
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    return o
def cube(name,size,loc,m,bevel=0.004,rot=(0,0,0)):
    bm_=bmesh.new(); bmesh.ops.create_cube(bm_,size=1.0); bmesh.ops.scale(bm_,vec=Vector(size),verts=bm_.verts)
    me=bpy.data.meshes.new(name); bm_.to_mesh(me); bm_.free(); return obj(me,name,m,loc,rot,bevel)
def cylinder(name,r1,r2,h,loc,m,seg=32,rot=(0,0,0),bevel=0.0):
    bm_=bmesh.new(); bmesh.ops.create_cone(bm_,cap_ends=True,segments=seg,radius1=r1,radius2=r2,depth=h)
    me=bpy.data.meshes.new(name); bm_.to_mesh(me); bm_.free(); o=obj(me,name,m,loc,rot,bevel,smooth=True); return o
def sphere(name,r,loc,m,scale=(1,1,1),sub=2):
    bm_=bmesh.new(); bmesh.ops.create_icosphere(bm_,subdivisions=sub,radius=r)
    me=bpy.data.meshes.new(name); bm_.to_mesh(me); bm_.free(); o=obj(me,name,m,loc,smooth=True); o.scale=scale; return o
def plane(name,w,h,loc,m,rot=(0,0,0)):
    me=bpy.data.meshes.new(name); bm_=bmesh.new(); bmesh.ops.create_grid(bm_,x_segments=1,y_segments=1,size=0.5)
    bmesh.ops.scale(bm_,vec=Vector((w,h,1)),verts=bm_.verts); bm_.to_mesh(me); bm_.free()
    me.uv_layers.new();
    for i,l in enumerate(me.loops): pass
    o=obj(me,name,m,loc,rot); return o
def uvplane(name,w,h,loc,m,rot=(0,0,0)):
    verts=[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)]
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for li,(u,v) in zip(range(4),[(0,0),(1,0),(1,1),(0,1)]): uv.data[li].uv=(u,v)
    return obj(me,name,m,loc,rot)
