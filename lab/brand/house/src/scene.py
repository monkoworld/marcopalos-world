# The writing room, built in Blender and path-traced so it reads as a real place.
# Usage: python3 scene.py <out_prefix> <width> <height> <samples> [mask]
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

W,D,H=7.2,8.0,4.6; BY=-4.0; T=0.45      # back wall at y=-4, walls 45 cm thick like the old island houses
M['planks']=mat('planks',img='planks.png',rough=0.22,scale=0.55,proj='FLAT')
# floor (warm polished wood) + patio
f=uvplane('floor',W,D,(0,0,0),M['planks'])
p=uvplane('patio',30,14,(0,BY-T-7,-0.01),M['patio'])
# side walls, front wall, ceiling, crown molding
cube('wallL',(0.3,D,H),(-W/2-0.15,0,H/2),M['plaster'],0); cube('wallR',(0.3,D,H),(W/2+0.15,0,H/2),M['plaster'],0)
cube('wallF',(W,0.3,H),(0,D/2+0.15,H/2),M['plaster'],0); cube('ceiling',(W+0.6,D+0.6,0.3),(0,0,H+0.15),M['plaster'],0)
for sx in(-1,1): cube('crown',(0.12,D,0.14),(sx*(W/2-0.06),0,H-0.07),M['trim'],0.02)
cube('crownB',(W,0.12,0.14),(0,BY+0.06,H-0.07),M['trim'],0.02)
# back wall with two tall arched doors, cut clean through the thick wall
DW,DH,DX=1.4,2.75,1.3; R_=DW/2
wall=cube('wallB',(W,T,H),(0,BY-T/2,H/2),M['plaster'],0)
for x in(-DX,DX):
    c1=cube('cut',(DW,T+0.4,DH),(x,BY-T/2,DH/2-0.01),M['plaster'],0)
    c2=cylinder('cutarc',R_,R_,T+0.4,(x,BY-T/2,DH),M['plaster'],64,(math.pi/2,0,0))
    for c in(c1,c2):
        c.hide_render=True; c.hide_viewport=True; bo=wall.modifiers.new('b','BOOLEAN'); bo.operation='DIFFERENCE'; bo.object=c
    # fanlight in the arch: half-round glass with radial bars
    verts=[(0,0,0)]+[(math.cos(math.pi*k/24)*(R_-0.03),0,math.sin(math.pi*k/24)*(R_-0.03)) for k in range(25)]
    me=bpy.data.meshes.new('fan'); me.from_pydata(verts,[],[(0,k,k+1) for k in range(1,25)]); obj(me,'fan',M['glass'],(x,BY-0.08,DH))
    for k in range(1,5):
        a_=math.pi*k/5; cube('fanbar',(R_-0.05,0.04,0.03),(x+math.cos(a_)*(R_-0.05)/2,BY-0.08,DH+math.sin(a_)*(R_-0.05)/2),M['trim'],0.003,(0,-a_,0))
    cube('transomBar',(DW,0.1,0.06),(x,BY-0.08,DH+0.01),M['trim'])
    cube('sill',(DW+0.1,T+0.06,0.04),(x,BY-T/2,0.02),M['stone'])
    # door leaves, thrown open into the room
    lw=DW/2-0.04
    for s in(-1,1):
        hinge=Vector((x+s*(DW/2-0.07),BY-0.02,0))
        parts=[]
        def leafpart(n,sz,lx,z):
            o=cube(n,sz,(0,0,0),M['trim'],0.003); o['lx']=lx; o['lz']=z; parts.append(o)
        leafpart('stile',(0.07,0.05,DH-0.04),0.035,DH/2); leafpart('stile',(0.07,0.05,DH-0.04),lw-0.035,DH/2)
        for k in range(5): leafpart('rail',(lw,0.05,0.07 if k in(0,4) else 0.04),lw/2,0.05+k*(DH-0.1)/4)
        leafpart('mull',(0.03,0.04,DH-0.1),lw/2,DH/2)
        gl_=uvplane('leafglass',lw-0.06,DH-0.12,(0,0,0),M['glass'],(math.pi/2,0,0)); gl_['lx']=lw/2; gl_['lz']=DH/2; parts.append(gl_)
        ang=s*math.radians(-112)
        for o in parts:
            lx=o['lx']*(-s); v=Vector((lx,0,0)); v.rotate(Euler((0,0,ang)))
            o.location=hinge+Vector((v.x,v.y,o['lz'])); o.rotation_euler.z+=ang
# baseboards
cube('baseL',(0.025,D,0.15),(-W/2+0.012,0,0.075),M['trim']); cube('baseR',(0.025,D,0.15),(W/2-0.012,0,0.075),M['trim'])
cube('baseB',(W,0.025,0.15),(0,BY+0.012,0.075),M['trim'])

# sheer curtains, caught by the wind: hung from a high rod, the long hems fly into the room
def curtain(name,x0,width,top,length,swing,drift,fold=13,ph=0.0):
    nx,nz=56,90; verts=[]; faces=[]
    for j in range(nz+1):
        t=j/nz; r=length*t
        for i in range(nx+1):
            u=i/nx
            a_=swing*(t**1.4)*(0.65+0.35*math.sin(u*math.pi+ph))
            y=r*math.sin(a_); z=top-r*math.cos(a_)
            x=x0+width*u + drift*(t**1.8)*(0.4+0.6*u)
            y+=0.055*math.sin(u*fold*math.pi*2+t*2.5+ph)*(0.5+t)
            y+=0.16*(t**2)*math.sin(t*7.0+u*3.5+ph)
            z+=0.07*(t**1.5)*math.sin(u*9+t*6+ph)
            verts.append((x,BY+0.3+y,max(0.01,z)))
    for j in range(nz):
        for i in range(nx): a=j*(nx+1)+i; faces.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces)
    o=obj(me,name,M['sheer'],smooth=True); return o
top=DH+R_+0.45
SIMC=[]
def curtain_sim(name,x0,width,length,mass):
    bm_=bmesh.new(); bmesh.ops.create_grid(bm_,x_segments=26,y_segments=48,size=0.5)
    bmesh.ops.scale(bm_,vec=Vector((width,length,1)),verts=bm_.verts)
    me=bpy.data.meshes.new(name); bm_.to_mesh(me); bm_.free()
    o=obj(me,name,M['sheer'],smooth=True)
    o.rotation_euler=Euler((math.pi/2,0,0)); o.location=(x0+width/2,BY+0.3,top-length/2)
    vg=o.vertex_groups.new(name='pin'); vg.add([v.index for v in me.vertices if v.co.y>length/2-1e-4],1.0,'REPLACE')
    cl=o.modifiers.new('cloth','CLOTH'); st=cl.settings
    st.quality=6; st.mass=mass; st.air_damping=0.6; st.bending_stiffness=0.02; st.tension_stiffness=4; st.compression_stiffness=4; st.shear_stiffness=2
    st.vertex_group_mass='pin'
    cl.collision_settings.use_self_collision=False; cl.collision_settings.distance_min=0.006
    cl.point_cache.frame_start=1; cl.point_cache.frame_end=120
    sub=o.modifiers.new('sub','SUBSURF'); sub.levels=1; sub.render_levels=2
    SIMC.append(o); return o
for x,big in((-DX,1),(DX,0)):
    curtain_sim('curtA' if big else 'curtC',x-DW/2-0.55,1.05,4.15,0.05 if big else 0.09)
    curtain_sim('curtB' if big else 'curtD',x+DW/2-0.5,1.05,4.15,0.06 if big else 0.1)
    cylinder('rod',0.016,0.016,DW+1.6,(x,BY+0.3,top+0.02),M['brass'],16,(0,math.pi/2,0))
f.modifiers.new('col','COLLISION')
COLLIDE=('cseat','cleg','cpost','cslat','desktop','apron','dleg','seat','back','arm','lampshade','lamppole')
# the wind off the garden, into the room, with a little turbulence
bpy.ops.object.effector_add(type='WIND',location=(-0.4,BY-1.5,1.6),rotation=(math.radians(-82),0,math.radians(8))); wind=bpy.context.active_object
wind.field.strength=320; wind.field.flow=0.0; wind.field.noise=2.5; wind.field.seed=7
bpy.ops.object.effector_add(type='TURBULENCE',location=(0,BY+1.5,2.0)); turb=bpy.context.active_object
turb.field.strength=40; turb.field.size=1.4; turb.field.flow=0.3

# ---------------- furniture ----------------
# rug
cylinder('rug',1.45,1.45,0.012,(-0.7,0.8,0.006),M['accent'],96)
cylinder('rugBorder',1.55,1.55,0.008,(-0.7,0.8,0.004),M['linen'],96)
# armchair (left), slightly turned toward the doors
def armchair(loc,rz):
    parts=[]
    parts.append(cube('seat',(0.82,0.8,0.2),(0,0,0.38),M['linen'],0.06))
    parts.append(cube('back',(0.82,0.2,0.7),(0,0.32,0.78),M['linen'],0.06))
    for s in(-1,1): parts.append(cube('arm',(0.13,0.8,0.42),(s*0.47,0.02,0.5),M['wood'],0.03))
    parts.append(cube('pillow',(0.42,0.13,0.34),(0.12,0.18,0.66),M['accent'],0.06))
    parts.append(cube('throw',(0.5,0.5,0.03),(-0.18,-0.1,0.49),M['cream'],0.012))
    for a in(-0.36,0.36):
        for b in(-0.33,0.33): parts.append(cylinder('leg',0.022,0.016,0.28,(a,b,0.14),M['dark'],12))
    for o in parts:
        v=Vector(o.location); v.rotate(Euler((0,0,rz))); o.location=Vector(loc)+v; o.rotation_euler.z+=rz
    for o in parts:
        if o.name.startswith(('seat','back','pillow')):
            o.modifiers.new('sub','SUBSURF').levels=2
            for pl in o.data.polygons: pl.use_smooth=True
armchair((-1.45,0.55,0),math.radians(200))
# small side table with a lamp-less candle and book
cylinder('sidetop',0.26,0.26,0.03,(-0.6,0.05,0.55),M['dark'],32); cylinder('sideleg',0.03,0.05,0.54,(-0.6,0.05,0.27),M['dark'],16)
cube('book',(0.22,0.16,0.04),(-0.62,0.05,0.585),M['accent'],0.004)
# record cabinet + player along the left wall
cube('cabinet',(0.5,1.6,0.62),(-W/2+0.27,-1.6,0.31),M['wood'],0.012)
cube('cabtop',(0.52,1.62,0.025),(-W/2+0.27,-1.6,0.635),M['dark'],0.006)
cube('rpbase',(0.36,0.46,0.09),(-W/2+0.3,-1.6,0.69),M['dark'],0.01)
cylinder('platter',0.15,0.15,0.015,(-W/2+0.3,-1.65,0.743),M['steel'],48)
cylinder('vinyl',0.148,0.148,0.004,(-W/2+0.3,-1.65,0.752),M['vinyl'],64)
cylinder('label',0.05,0.05,0.002,(-W/2+0.3,-1.65,0.755),M['accent'],32)
cube('tonearm',(0.012,0.24,0.012),(-W/2+0.42,-1.52,0.77),M['brass'],0.002,(0,0,0.3))
for k in range(5): cube('sleeve',(0.012,0.31,0.31),(-W/2+0.65+k*0.018,-1.0,0.16),M['cream' if k else 'accent'],0.002,(0,-0.22,0))
# bookshelf left wall, front half
cube('shelf',(0.34,2.2,1.9),(-W/2+0.18,1.7,0.95),M['wood'],0.01)
spm=imgmat('spines',os.path.join(TEX,'spines.png'),0.8)
for k in range(4):
    cube('board',(0.32,2.14,0.03),(-W/2+0.19,1.7,0.22+k*0.45),M['dark'],0.004)
    uvplane('books',2.1,0.38,(-W/2+0.36,1.7,0.22+k*0.45+0.205),spm,(math.pi/2,0,-math.pi/2))
# writing desk by the right door, under the light
dx,dy=2.2,-2.0
cube('desktop',(1.7,0.85,0.05),(dx,dy,0.78),M['wood'],0.008)
cube('apron',(1.56,0.75,0.12),(dx,dy,0.69),M['wood'],0.006)
for a in(-0.79,0.79):
    for b in(-0.36,0.36): cube('dleg',(0.055,0.055,0.75),(dx+a,dy+b,0.375),M['wood'],0.006)
# chair pulled out
cx,cy=2.15,-1.3
cube('cseat',(0.48,0.46,0.045),(cx,cy,0.47),M['wood'],0.006)
for a in(-0.21,0.21):
    for b in(-0.2,0.2): cube('cleg',(0.04,0.04,0.47),(cx+a,cy+b,0.235),M['wood'],0.004)
for a in(-0.21,0.21): cube('cpost',(0.04,0.04,0.5),(cx+a,cy+0.2,0.72),M['wood'],0.004)
for z in(0.62,0.82,0.95): cube('cslat',(0.46,0.025,0.05),(cx,cy+0.2,z),M['wood'],0.004)
# on the desk: lyric sheets, pencil, coffee, cassette recorder, flowers
pm=imgmat('paper',os.path.join(TEX,'paper.png'),0.9)
uvplane('sheet',0.24,0.31,(dx-0.08,dy+0.05,0.8055),pm,(0,0,0.18))
uvplane('sheet2',0.24,0.31,(dx-0.28,dy-0.05,0.8052),M['cream'],(0,0,-0.25))
cube('pencil',(0.16,0.008,0.008),(dx+0.15,dy+0.12,0.81),mat('yellow',(0.85,0.6,0.15),0.4),0.002,(0,0,0.6))
cylinder('cup',0.045,0.04,0.09,(dx+0.55,dy-0.15,0.85),M['ceramic'],32); cylinder('coffee',0.041,0.041,0.002,(dx+0.55,dy-0.15,0.885),M['coffee'],32)
cube('recorder',(0.3,0.18,0.07),(dx-0.55,dy-0.12,0.84),M['black'],0.008,(0,0,0.25))
cube('window',(0.18,0.08,0.004),(dx-0.55,dy-0.12,0.877),M['steel'],0.001,(0,0,0.25))
for k in range(4): cube('key',(0.035,0.03,0.02),(dx-0.62+k*0.042,dy-0.2,0.884),M['cream'],0.003,(0,0,0.25))
cylinder('vase',0.05,0.035,0.2,(dx+0.72,dy+0.25,0.9),M['ceramic'],32)
for k in range(9):
    a=random.random()*6.28; r=random.random()*0.07
    sphere('bloom',0.035+random.random()*0.02,(dx+0.72+math.cos(a)*r,dy+0.25+math.sin(a)*r,1.05+random.random()*0.12),M['petal'],(1,1,0.7),1)
for k in range(5):
    cylinder('stem',0.004,0.004,0.22,(dx+0.72+random.uniform(-.03,.03),dy+0.25+random.uniform(-.03,.03),1.0),M['leafy'],6,(random.uniform(-.3,.3),random.uniform(-.3,.3),0))
# guitar on a stand, on the floor: cradle in front, a pole behind that the neck rests on
gx,gy=2.95,-0.95
for s_ in(-1,1): cube('standfoot',(0.025,0.42,0.02),(gx+s_*0.11,gy-0.16,0.01),M['black'],0.004,(0,0,s_*0.18))
cube('cradle',(0.3,0.05,0.025),(gx,gy+0.02,0.1),M['black'],0.004); cube('cradlelip',(0.3,0.012,0.05),(gx,gy+0.05,0.12),M['black'],0.003)
for s_ in(-1,1): cube('cradleleg',(0.02,0.02,0.1),(gx+s_*0.13,gy+0.02,0.05),M['black'],0.003)
pole_top=Vector((gx,gy-0.215,0.95)); pole_bot=Vector((gx,gy-0.38,0.0)); mid=(pole_top+pole_bot)/2; L_=(pole_top-pole_bot).length
ang=math.atan2(pole_top.y-pole_bot.y,pole_top.z-pole_bot.z)
cylinder('standpole',0.011,0.011,L_,tuple(mid),M['black'],10,(-ang,0,0))
cube('yoke',(0.09,0.03,0.025),(gx,gy-0.21,0.96),M['black'],0.004)
def guitar(loc,tilt):
    P=[sphere('gb1',0.21,(0,0,0.0),M['guitar'],(1,0.24,1.05),3),sphere('gb2',0.165,(0,0,0.31),M['guitar'],(1,0.24,1),3),
       cylinder('ghole',0.05,0.05,0.01,(0,-0.05,0.2),M['black'],24,(math.pi/2,0,0)),
       cube('gneck',(0.05,0.03,0.62),(0,0,0.76),M['dark'],0.006),cube('ghead',(0.085,0.03,0.17),(0,0,1.14),M['dark'],0.006),
       cube('gbridge',(0.12,0.01,0.02),(0,-0.05,0.0),M['dark'],0.002)]
    for o in P:
        v=Vector(o.location); v.rotate(Euler((tilt,0,0))); o.location=Vector(loc)+v; o.rotation_euler=Euler((o.rotation_euler.x+tilt,0,0))
guitar((gx,gy+0.02,0.12+0.22),math.radians(13))
# potted palm by the left door
cylinder('pot',0.28,0.22,0.5,(-0.02,BY+0.85,0.25),M['terracotta'],40)
cylinder('soil',0.26,0.26,0.01,(-0.02,BY+0.85,0.49),M['coffee'],32)
def frond(name,loc,length,yaw,pitch,m=None):
    w=length*0.42; nx,ny=2,10; verts=[];faces=[]
    for j in range(ny+1):
        t=j/ny
        for i in range(nx+1):
            u=i/nx-0.5; verts.append((u*w*(1-0.4*t),t*length,-(t**2)*length*0.35+abs(u)*0.04))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; faces.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); uv=me.uv_layers.new()
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi=me.loops[li].vertex_index; j,i=divmod(vi,nx+1); uv.data[li].uv=(i/nx,j/ny)
    o=obj(me,name,m or M['frond'],loc,(pitch,0,yaw),smooth=True); return o
for k in range(11):
    frond('pf',(-0.02,BY+0.85,0.55),1.1+random.random()*0.4,k/11*6.28+random.random()*0.3,math.radians(25+random.random()*30))
# framed photographs of the road on the right wall
for src,(y,z,w,h) in [('story/falls.jpg',(-0.55,2.05,0.62,0.46)),('story/aurora.jpg',(0.3,2.05,0.62,0.46)),('story/under.jpg',(-0.12,1.4,0.5,0.62))]:
    cube('frame',(0.04,w+0.08,h+0.08),(W/2-0.03,y,z),M['dark'],0.004)
    cube('mat',(0.042,w+0.02,h+0.02),(W/2-0.031,y,z),M['cream'],0.002)
    uvplane('photo',w-0.06,h-0.06,(W/2-0.053,y,z),imgmat('ph',SITE+src,0.5),(math.pi/2,0,math.pi/2))
# one big photograph over the armchair side
cube('bigframe',(0.05,1.3,0.92),(-W/2+0.03,-0.3,2.0),M['dark'],0.004); cube('bigmat',(0.052,1.22,0.84),(-W/2+0.031,-0.3,2.0),M['cream'],0.002)
uvplane('bigphoto',1.1,0.72,(-W/2+0.058,-0.3,2.0),imgmat('bp',SITE+'story/desert.jpg',0.5),(math.pi/2,0,-math.pi/2))


# low bookshelves along both walls near the doors, a floor lamp, books, a corner plant
for sx in(-1,1):
    cube('lowshelf',(0.38,1.9,0.95),(sx*(W/2-0.2),-2.95,0.475),M['wood'],0.01)
    for k in range(2):
        cube('lsb',(0.36,1.86,0.025),(sx*(W/2-0.2),-2.95,0.1+k*0.42),M['dark'],0.004)
        uvplane('lbooks',1.84,0.36,(sx*(W/2-0.39),-2.95,0.1+k*0.42+0.2),spm,(math.pi/2,0,-sx*math.pi/2))
    cube('lstop',(0.4,1.92,0.03),(sx*(W/2-0.2),-2.95,0.965),M['dark'],0.006)
cube('stack1',(0.26,0.2,0.05),(-(W/2-0.25),-2.5,1.005),M['accent'],0.004); cube('stack2',(0.24,0.18,0.04),(-(W/2-0.25),-2.5,1.05),M['cream'],0.004)
cylinder('lampbase',0.14,0.14,0.02,(-2.35,0.05,0.01),M['brass'],32); cylinder('lamppole',0.012,0.012,1.5,(-2.35,0.05,0.76),M['brass'],12)
lsh=cylinder('lampshade',0.2,0.15,0.26,(-2.35,0.05,1.55),M['linen'],40)
bl=bpy.data.lights.new('bulb','POINT'); bl.energy=18; bl.color=(1,0.82,0.6); bl.shadow_soft_size=0.08
bo=bpy.data.objects.new('bulb',bl); sc.collection.objects.link(bo); bo.location=(-2.35,0.05,1.5)
cylinder('cpot',0.22,0.17,0.42,(W/2-0.45,-3.55,0.21),M['terracotta'],32)
for k in range(9): frond('cf',(W/2-0.45,-3.55,0.42),0.9+random.random()*0.4,k/9*6.28,math.radians(15+random.random()*35))
for k in range(3): cube('floorbooks',(0.3,0.22,0.05),(-W/2+0.7,0.4,0.025+k*0.05),M['cream' if k!=1 else 'accent'],0.004,(0,0,k*0.2))

# ---------------- outside ----------------
oy=BY-T
# balustrade
cube('railtop',(16,0.42,0.12),(0,oy-6.0,0.98),M['stone'],0.02); cube('railbot',(16,0.42,0.12),(0,oy-6.0,0.08),M['stone'],0.02)
x=-7.8
while x<=7.8:
    cylinder('baluster',0.06,0.075,0.8,(x,oy-6.0,0.52),M['stone'],12); x+=0.3
# pergola with bougainvillea
for px,py in [(-4.3,oy-1.0),(4.3,oy-1.0),(-4.3,oy-4.8),(4.3,oy-4.8)]: cylinder('post',0.12,0.14,3.3,(px,py,1.65),M['stone'],20)
for i in range(18): cube('purlin',(0.08,4.6,0.16),(-4.6+i*0.54,oy-2.9,3.38),M['dark'],0.006)
for py in(oy-1.0,oy-4.8): cube('pbeam',(9.4,0.16,0.22),(0,py,3.24),M['dark'],0.006)
def cluster(cx,cy,cz,n,spread):
    for k in range(n):
        sphere('bougie',0.05+random.random()*0.06,(cx+random.gauss(0,spread),cy+random.gauss(0,spread),cz+random.gauss(0,spread*0.6)),M['petal'],(1,1,0.6),1)
for k in range(26):
    side=1 if k%2 else -1; cluster(side*(4.0+random.random()*0.6),oy-0.8-random.random()*4.4,1.4+random.random()*1.9,26,0.22)
for k in range(22): cluster(-4.4+random.random()*8.8,oy-1.0-random.random()*3.8,3.45,22,0.25)
for k in range(30): cluster(-7.5+random.random()*15,oy-7.0-random.random()*0.4,1.25,14,0.18)
# hedge beyond the rail
for k in range(34):
    s=sphere('hedge',0.55+random.random()*0.45,(-8.5+k*0.52,oy-7.0-random.random()*0.7,0.55),M['leafy'],(1,1,0.8),2)
    d=s.modifiers.new('d','DISPLACE'); t=bpy.data.textures.new('n','CLOUDS'); t.noise_scale=0.25; d.texture=t; d.strength=0.25
# palms
def palm(x,y,h,s):
    cylinder('trunk',0.12*s,0.2*s,h,(x,y,h/2),M['trunk'],16,(0,0.05*(1 if x<0 else -1),0))
    for k in range(13):
        frond('fr',(x,y,h),2.6*s+random.random()*0.5,k/13*6.28+random.random()*0.4,math.radians(55+random.random()*35))
palm(-2.6,oy-9,6.4,1.1); palm(3.1,oy-10.5,7.4,1.2); palm(0.7,oy-14,8.6,1.25); palm(-6.2,oy-12,7.0,1.1); palm(6.6,oy-8.5,5.6,1.0)
# hills
h_=sphere('hills',30,(0,oy-55,-2),M['hill'],(1.8,0.5,0.17),3)

# ---------------- light ----------------
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes['Background']
try:
    sk=nt.nodes.new('ShaderNodeTexSky')
    for t in('MULTIPLE_SCATTERING','NISHITA','HOSEK_WILKIE'):
        try: sk.sky_type=t; break
        except: pass
    try: sk.sun_elevation=math.radians(24); sk.sun_rotation=math.radians(160); sk.air_density=1.0; sk.dust_density=2.0
    except: pass
    nt.links.new(sk.outputs['Color'],bg.inputs['Color']); bg.inputs['Strength'].default_value=0.35
except Exception as e:
    bg.inputs['Color'].default_value=(0.6,0.75,0.9,1); bg.inputs['Strength'].default_value=1.0
sun=bpy.data.lights.new('sun','SUN'); sun.energy=7.0; sun.angle=math.radians(1.5); sun.color=(1.0,0.9,0.78)
so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so)
so.rotation_euler=Euler((math.radians(64),0,math.radians(205)))   # low afternoon sun from the garden, into the room
# soft bounce so the white room feels airy
fill=bpy.data.lights.new('fill','AREA'); fill.energy=520; fill.size=4; fill.color=(1,0.96,0.9)
fo=bpy.data.objects.new('fill',fill); sc.collection.objects.link(fo); fo.location=(0,3.2,3.6); fo.rotation_euler=Euler((math.radians(35),0,0))
for x in(-DX,DX):
    pl=bpy.data.lights.new('portal','AREA'); pl.size=DW; pl.shape='RECTANGLE'; pl.size_y=DH+R_
    try: pl.cycles.is_portal=True
    except: pass
    po=bpy.data.objects.new('portal',pl); sc.collection.objects.link(po); po.location=(x,BY-0.1,(DH+R_)/2); po.rotation_euler=Euler((math.radians(-90),0,0))

# haze: a soft volume filling the room, so light becomes beams
hz=cube('haze',(W-0.05,D+12,H-0.05),(0,-5.5,H/2),M['plaster'],0)
vm=bpy.data.materials.new('hazevol'); vm.use_nodes=True; nt=vm.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
pv=nt.nodes.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value=0.022; pv.inputs['Anisotropy'].default_value=0.55; pv.inputs['Color'].default_value=(1,0.98,0.95,1)
nt.links.new(pv.outputs[0],nt.nodes['Material Output'].inputs['Volume']); vm['role']='haze'; hz.data.materials[0]=vm
# ---------------- camera ----------------
cd=bpy.data.cameras.new('cam'); cd.lens=16; cd.sensor_width=36
cam=bpy.data.objects.new('cam',cd); sc.collection.objects.link(cam); sc.camera=cam
PORT=RH>RW
cam.location=(0.0,2.75,1.5) if not PORT else (-0.25,2.2,1.5); cam.rotation_euler=Euler((math.radians(88.5),0,math.radians(180))) if not PORT else Euler((math.radians(89),0,math.radians(178)))
if PORT: cd.lens=16; cd.sensor_fit='VERTICAL'; cd.sensor_height=36
cd.dof.use_dof=False

# ---------------- render ----------------
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.render.resolution_x=RW; sc.render.resolution_y=RH; sc.render.resolution_percentage=100
sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True
try: sc.cycles.denoiser='OPENIMAGEDENOISE'
except: pass
sc.cycles.max_bounces=6; sc.cycles.diffuse_bounces=3; sc.cycles.glossy_bounces=2; sc.cycles.transmission_bounces=6; sc.cycles.transparent_max_bounces=12
sc.cycles.volume_bounces=0; sc.cycles.volume_step_rate=3.0; sc.cycles.caustics_reflective=False; sc.cycles.caustics_refractive=False; sc.cycles.sample_clamp_indirect=6
try: sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
except:
    try: sc.view_settings.view_transform='Filmic'
    except: pass
sc.view_settings.exposure=0.25
sc.render.image_settings.file_format='PNG'

if MASK:
    # R = song accent, G = sheer curtains, B = outside (sky and garden through the doors)
    def em(rgb):
        m=bpy.data.materials.new('em'); m.use_nodes=True; nt=m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
        e=nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value=(*rgb,1); e.inputs['Strength'].default_value=1
        nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs['Surface']); return m
    BLK,RED,GRN,BLU=em((0,0,0)),em((1,0,0)),em((0,1,0)),em((0,0,1))
    for o in sc.objects:
        if o.type!='MESH' or not o.data.materials: continue
        r=o.data.materials[0].get('role','base')
        outside=o.location.y<BY-T-0.2 and o.name not in('floor',)
        if r=='haze': o.hide_render=True; continue
        if r=='glass': continue
        new = RED if r=='accent' else GRN if r=='curtain' else (BLU if outside else BLK)
        if r=='accent' and outside: new=RED
        o.data.materials[0]=new
    wd.node_tree.nodes['Background'].inputs['Color'].default_value=(0,0,1,1);
    for l in list(wd.node_tree.links):
        if l.to_node.name=='Background': wd.node_tree.links.remove(l)
    wd.node_tree.nodes['Background'].inputs['Strength'].default_value=1
    for o in sc.objects:
        if o.type=='LIGHT': o.hide_render=True
    sc.cycles.samples=16; sc.cycles.use_denoising=False; sc.cycles.max_bounces=0; sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=0
    try: sc.view_settings.look='None'
    except: pass

FR=int(os.environ.get('CLOTHFRAME','78'))
for o in list(sc.objects):
    if o.type=='MESH' and o.name.split('.')[0] in COLLIDE: o.modifiers.new('col','COLLISION')
for fr in range(1,FR+1): sc.frame_set(fr)
sc.render.filepath=OUT+('_mask' if MASK else '')+'.png'
bpy.ops.render.render(write_still=True)

# hotspot positions in image space (0..1, top-left origin)
spots={'record':(-W/2+0.3,-1.62,0.8),'sheet':(dx-0.08,dy+0.05,0.83),'tape':(dx-0.55,dy-0.12,0.9),'door':(-DX,BY-0.6,1.45),'door2':(DX,BY-0.6,1.45),'photos':(W/2-0.06,0.55,2.0),'guitar':(2.95,-0.98,0.9),'chair':(-1.45,0.55,0.8)}
res={}
for k,v in spots.items():
    c=world_to_camera_view(sc,cam,Vector(v)); res[k]=[round(c.x,4),round(1-c.y,4)]
json.dump({'w':RW,'h':RH,'spots':res},open(OUT+'_spots.json','w'))
print('done',sc.render.filepath)
