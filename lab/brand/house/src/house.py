# Casa Palos: the front of the house. Key West white house, saffron shutters, arcade below, gallery above,
# palms and bougainvillea, a door left open with white light inside. Path-traced.
# Usage: python3 house.py <out_prefix> <width> <height> <samples> [mask]
exec(open(__file__.replace('house.py','lib.py')).read())

M={}
M['stucco']=mat('stucco',(0.86,0.85,0.82),0.9,bump=0.03)
M['trim']=mat('trim',(0.96,0.95,0.93),0.45)
M['shutter']=mat('shutter',(0.86,0.6,0.13),0.55)
M['door']=mat('door',(0.2,0.12,0.07),0.4)
M['roof']=mat('roof',(0.62,0.64,0.65),0.35,0.6)
M['stone']=mat('stone',(0.86,0.81,0.73),0.85,bump=0.12)
M['tile']=mat('tile',img='tile.png',rough=0.35,scale=0.7,proj='FLAT')
M['brass']=mat('brass',(0.75,0.58,0.32),0.28,1.0)
M['black']=mat('black',(0.03,0.03,0.03),0.4)
M['leafy']=mat('hedge',(0.1,0.19,0.06),0.8,bump=0.6)
M['grass']=mat('grass',(0.16,0.27,0.08),0.95,bump=0.4)
M['trunk']=mat('trunk',(0.27,0.23,0.18),0.95)
M['crown']=mat('crown',(0.25,0.24,0.12),0.8,bump=0.5)
M['mulch']=mat('mulch',(0.09,0.065,0.045),0.95,bump=0.6)
_nt=M['trunk'].node_tree; _w=_nt.nodes.new('ShaderNodeTexWave'); _w.bands_direction='Z'; _w.inputs['Scale'].default_value=1.6; _w.inputs['Distortion'].default_value=3
_tc=_nt.nodes.new('ShaderNodeTexCoord'); _nt.links.new(_tc.outputs['Object'],_w.inputs['Vector'])
_bm=_nt.nodes.new('ShaderNodeBump'); _bm.inputs['Strength'].default_value=0.6; _nt.links.new(_w.outputs['Fac'],_bm.inputs['Height']); _nt.links.new(_bm.outputs['Normal'],_nt.nodes['Principled BSDF'].inputs['Normal'])
_ramp=_nt.nodes.new('ShaderNodeMixRGB'); _ramp.inputs['Color1'].default_value=(0.13,0.12,0.1,1); _ramp.inputs['Color2'].default_value=(0.2,0.185,0.16,1)
_nt.links.new(_w.outputs['Fac'],_ramp.inputs['Fac']); _nt.links.new(_ramp.outputs[0],_nt.nodes['Principled BSDF'].inputs['Base Color'])
M['terracotta']=mat('terracotta',(0.62,0.33,0.2),0.85,bump=0.1)
M['interior']=mat('interior',(0.5,0.47,0.43),0.9)
M['petal']=mat('petal',(0.78,0.1,0.38),0.6); M['petal']['role']='accent'
M['hib']=mat('hibiscus',(0.9,0.25,0.12),0.5); M['hib']['role']='accent'
M['bleaf']=mat('bleaf',(0.06,0.14,0.04),0.6)
_pt=M['petal'].node_tree; _b=_pt.nodes['Principled BSDF']
try: _b.inputs['Subsurface Weight'].default_value=0.0
except: pass
_tl=_pt.nodes.new('ShaderNodeBsdfTranslucent'); _tl.inputs['Color'].default_value=(0.9,0.2,0.5,1); _mx=_pt.nodes.new('ShaderNodeMixShader'); _mx.inputs['Fac'].default_value=0.35
_pt.links.new(_b.outputs[0],_mx.inputs[1]); _pt.links.new(_tl.outputs[0],_mx.inputs[2]); _pt.links.new(_mx.outputs[0],_pt.nodes['Material Output'].inputs['Surface'])
g=bpy.data.materials.new('glass'); g.use_nodes=True; nt=g.node_tree; b=nt.nodes['Principled BSDF']
b.inputs['Base Color'].default_value=(0.05,0.06,0.06,1); b.inputs['Roughness'].default_value=0.03; b.inputs['Metallic'].default_value=0.0
try: b.inputs['Specular IOR Level'].default_value=0.9
except: pass
g['role']='base'; M['glass']=g
# white light behind the door: the dream inside
e=bpy.data.materials.new('dream'); e.use_nodes=True; nt=e.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
em_=nt.nodes.new('ShaderNodeEmission'); em_.inputs['Color'].default_value=(1,0.97,0.92,1); em_.inputs['Strength'].default_value=9
nt.links.new(em_.outputs[0],nt.nodes['Material Output'].inputs['Surface']); e['role']='dream'; M['dream']=e
c=bpy.data.materials.new('sheer'); c.use_nodes=True; nt=c.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
tl=nt.nodes.new('ShaderNodeBsdfTranslucent'); df=nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value=(0.95,0.94,0.92,1)
m1=nt.nodes.new('ShaderNodeMixShader'); m1.inputs['Fac'].default_value=0.5; nt.links.new(tl.outputs[0],m1.inputs[1]); nt.links.new(df.outputs[0],m1.inputs[2])
nt.links.new(m1.outputs[0],nt.nodes['Material Output'].inputs['Surface']); c['role']='base'; M['sheer']=c
lf=bpy.data.materials.new('leaf'); lf.use_nodes=True; nt=lf.node_tree; b=nt.nodes['Principled BSDF']
b.inputs['Base Color'].default_value=(0.1,0.2,0.05,1); b.inputs['Roughness'].default_value=0.45
tl=nt.nodes.new('ShaderNodeBsdfTranslucent'); tl.inputs['Color'].default_value=(0.35,0.55,0.1,1)
mx=nt.nodes.new('ShaderNodeMixShader'); mx.inputs['Fac'].default_value=0.3
nt.links.new(b.outputs[0],mx.inputs[1]); nt.links.new(tl.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],nt.nodes['Material Output'].inputs['Surface'])
lf['role']='frond'; M['frond']=lf

def boolcut(target,cutter):
    cutter.hide_render=True; cutter.hide_viewport=True
    bo=target.modifiers.new('b','BOOLEAN'); bo.operation='DIFFERENCE'; bo.object=cutter

HW=14.0; G1=3.7; G2=3.4; VD=2.8      # width, floor heights, veranda depth
TOP=G1+G2
# house body
body=cube('body',(HW,9,TOP),(0,-4.5,TOP/2),M['stucco'],0)
# ground floor arcade wall in front of the veranda, five arched bays
arc=cube('arcade',(HW,0.42,G1),(0,VD,G1/2),M['stucco'],0)
BAY=HW/5; AW=2.1; AS=2.35; AR=AW/2
for i in range(5):
    x=-HW/2+BAY*(i+.5)
    boolcut(arc,cube('c',(AW,1,AS),(x,VD,AS/2-0.01),M['stucco'],0))
    boolcut(arc,cylinder('c',AR,AR,1,(x,VD,AS),M['stucco'],64,(math.pi/2,0,0)))
    cube('keystone',(0.22,0.46,0.3),(x,VD,AS+AR+0.05),M['trim'],0.01)
cube('arcCap',(HW+0.2,0.56,0.2),(0,VD,G1-0.05),M['trim'],0.01)
cube('plinth',(HW+0.1,0.5,0.25),(0,VD,0.12),M['trim'],0.01)
# veranda floor in island tile, ceiling
uvplane('verandaFloor',HW,VD,(0,VD/2,0.02),M['tile'])
cube('verandaCeil',(HW,VD,0.2),(0,VD/2,G1-0.1),M['stucco'],0)
# second floor gallery: floor slab, posts, white balustrade
cube('galleryFloor',(HW+0.3,VD+0.3,0.16),(0,VD/2,G1+0.06),M['trim'],0.01)
for i in range(6):
    x=-HW/2+BAY*i
    cube('post',(0.18,0.18,G2),(max(-HW/2+0.1,min(HW/2-0.1,x)),VD,G1+G2/2),M['trim'],0.01)
cube('railTop',(HW,0.12,0.08),(0,VD,G1+1.05),M['trim'],0.01)
cube('railBot',(HW,0.12,0.08),(0,VD,G1+0.2),M['trim'],0.01)
x=-HW/2+0.15
while x<HW/2-0.1:
    cube('baluster',(0.05,0.05,0.82),(x,VD,G1+0.62),M['trim'],0.005); x+=0.16
# roof: low hip with a deep overhang, island tin
bm_=bmesh.new()
ox,oy0,oy1,rz,rh=HW/2+0.9,-9.6,VD+0.9,TOP,2.0
v=[bm_.verts.new(p) for p in [(-ox,oy1,rz),(ox,oy1,rz),(ox,oy0,rz),(-ox,oy0,rz),(-ox+4,(oy0+oy1)/2,rz+rh),(ox-4,(oy0+oy1)/2,rz+rh)]]
for f_ in [(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4)]: bm_.faces.new([v[i] for i in f_])
me=bpy.data.meshes.new('roof'); bm_.to_mesh(me); bm_.free(); r=obj(me,'roof',M['roof']); s=r.modifiers.new('s','SOLIDIFY'); s.thickness=0.12
cube('fascia',(2*ox,0.06,0.22),(0,oy1,rz-0.08),M['trim'],0.005)
# windows with saffron louvered shutters, thrown open
def shutter(x,y,z,w,h,ang,side):
    parts=[]
    parts.append(cube('sf',(w,0.04,0.06),(0,0,h/2-0.03),M['shutter'],0.004)); parts.append(cube('sf',(w,0.04,0.06),(0,0,-h/2+0.03),M['shutter'],0.004))
    parts.append(cube('sf',(0.06,0.04,h),(-w/2+0.03,0,0),M['shutter'],0.004)); parts.append(cube('sf',(0.06,0.04,h),(w/2-0.03,0,0),M['shutter'],0.004))
    n=int(h/0.07)
    for k in range(n): parts.append(cube('slat',(w-0.1,0.012,0.06),(0,0,-h/2+0.06+k*(h-0.12)/n),M['shutter'],0.002,(math.radians(35),0,0)))
    hinge=Vector((x,y,z))
    for o in parts:
        lv=Vector(o.location)+Vector((side*w/2,0,0)); lv.rotate(Euler((0,0,ang))); o.location=hinge+lv; o.rotation_euler.z+=ang
def window(x,z,w,h,y=0.0):
    cut=cube('wc',(w,1.2,h),(x,y,z),M['stucco'],0); boolcut(body,cut)
    cube('reveal',(w,0.3,0.03),(x,y-0.15,z-h/2+0.015),M['trim'])
    uvplane('glass',w-0.04,h-0.04,(x,y-0.3,z),M['glass'],(math.pi/2,0,0))
    uvplane('sheerIn',w,h,(x,y-0.5,z),M['sheer'],(math.pi/2,0,0))
    cube('casing',(w+0.2,0.06,0.1),(x,y+0.03,z+h/2+0.05),M['trim'],0.005); cube('sill',(w+0.24,0.14,0.06),(x,y+0.06,z-h/2-0.03),M['trim'],0.005)
    for s in(-1,1): cube('casingS',(0.08,0.06,h),(x+s*(w/2+0.04),y+0.03,z),M['trim'],0.005)
    for s in(-1,1): shutter(x+s*(w/2+0.08),y+0.08,z,w/2,h,s*math.radians(-160) if s<0 else math.radians(160),s)
for i in range(5):
    x=-HW/2+BAY*(i+.5)
    window(x,G1+1.55,1.05,2.3)
    if i!=2: window(x,1.4,1.05,2.2)
# the front door: tall arch, two leaves, one swung in; white light behind it
DX,DWd,DHd=0.0,1.5,2.55; DR=DWd/2
boolcut(body,cube('dc',(DWd,1.2,DHd),(0,0,DHd/2-0.01),M['stucco'],0)); boolcut(body,cylinder('dca',DR,DR,1.2,(0,0,DHd),M['stucco'],64,(math.pi/2,0,0)))
uvplane('dreamIn',DWd+0.4,DHd+DR+0.4,(0,-1.2,(DHd+DR)/2),M['dream'],(math.pi/2,0,0))
cube('step1',(2.6,0.5,0.12),(0,0.4,0.06),M['stone'],0.01)
for s in(-1,1):
    lw=DWd/2-0.02; ang=math.radians(-78) if s<0 else math.radians(58)
    hinge=Vector((s*(DWd/2-0.02),-0.25,0))
    for (lx,lz,sx,sz) in [(lw/2,DHd/2,lw,DHd)]:
        o=cube('leaf',(sx,0.07,sz),(0,0,0),M['door'],0.006)
        lv=Vector((-s*lx,0,0)); lv.rotate(Euler((0,0,ang))); o.location=hinge+Vector((lv.x,lv.y,lz)); o.rotation_euler.z=ang
    # panels
    for k in range(3):
        o=cube('panel',(lw-0.2,0.02,DHd/3-0.2),(0,0,0),M['door'],0.01); lv=Vector((-s*lw/2,0.045,0.2+k*DHd/3+(DHd/3-0.2)/2)); lv.rotate(Euler((0,0,ang))); o.location=hinge+lv; o.rotation_euler.z=ang
cube('doorCasing',(DWd+0.3,0.08,0.12),(0,0.05,DHd-0.05),M['trim'])
# fanlight over the door
verts=[(0,0,0)]+[(math.cos(math.pi*k/24)*(DR-0.03),0,math.sin(math.pi*k/24)*(DR-0.03)) for k in range(25)]
me=bpy.data.meshes.new('fan'); me.from_pydata(verts,[],[(0,k,k+1) for k in range(1,25)]); obj(me,'fan',M['dream'],(0,-0.3,DHd))
for k in range(1,6):
    a_=math.pi*k/6; cube('fanbar',(DR-0.05,0.04,0.03),(math.cos(a_)*(DR-0.05)/2,-0.25,DHd+math.sin(a_)*(DR-0.05)/2),M['trim'],0.003,(0,-a_,0))
# brass lanterns either side of the door, warm
for s in(-1,1):
    lx=s*1.35
    cube('lanternCap',(0.24,0.24,0.06),(lx,0.22,2.55),M['brass'],0.01); cube('lanternBox',(0.2,0.2,0.36),(lx,0.22,2.34),M['glass'],0.005)
    for a in(-1,1):
        for b in(-1,1): cube('lanternPost',(0.02,0.02,0.36),(lx+a*0.1,0.22+b*0.1,2.34),M['brass'],0.002)
    cube('lanternArm',(0.03,0.2,0.03),(lx,0.1,2.56),M['brass'],0.003)
    lt=bpy.data.lights.new('lantern','POINT'); lt.energy=30; lt.color=(1,0.72,0.42); lt.shadow_soft_size=0.05
    lo=bpy.data.objects.new('lantern',lt); sc.collection.objects.link(lo); lo.location=(lx,0.22,2.34)
cube('knocker',(0.09,0.03,0.12),(0.45,-0.14,1.45),M['brass'],0.01)
# ground: stone court, tiled path, planting beds
cube('court',(60,40,0.2),(0,10,-0.1),M['stone'],0)
uvplane('path',2.2,16,(0,VD+8.2,0.005),M['tile'])
for s in(-1,1):
    cube('bed',(4.6,10,0.32),(s*4.3,VD+6.5,0.16),M['stone'],0.02)
    cube('soil',(4.3,9.7,0.04),(s*4.3,VD+6.5,0.33),M['mulch'],0)
cube('steps',(3.2,0.6,0.22),(0,VD+0.5,0.11),M['stone'],0.01)
# leaves and fronds
def frond(name,loc,length,yaw,pitch,m=None,droop=0.5):
    verts=[];faces=[]
    def spine(t):
        return Vector((0,t*length,-(t**2)*length*droop))
    step=0.055 if length>1.5 else 0.045
    n=int(length/step)
    for k in range(2,n):
        t=k/n; p=spine(t); d=(spine(min(1,t+0.01))-p).normalized()
        ll=length*0.36*math.sin(math.pi*min(1,t*1.15))**0.7+0.05; lw=0.028+0.018*(1-t)
        for side in(-1,1):
            # leaflet sweeps forward and hangs a little
            out=Vector((side*math.cos(0.7),math.sin(0.7),-0.35)).normalized()
            tip=p+out*ll+Vector((0,0,-ll*0.25*t))
            side_v=d*lw
            i0=len(verts); verts+= [tuple(p-side_v*0.5),tuple(p+side_v*0.5),tuple(tip+side_v*0.15),tuple(tip-side_v*0.15)]
            faces.append((i0,i0+1,i0+2,i0+3))
    # the rachis
    for k in range(n):
        t0,t1=k/n,(k+1)/n; a,b=spine(t0),spine(t1); w_=0.018*(1-t0)+0.004
        i0=len(verts); verts+=[tuple(a+Vector((-w_,0,0))),tuple(a+Vector((w_,0,0))),tuple(b+Vector((w_,0,0))),tuple(b+Vector((-w_,0,0)))]; faces.append((i0,i0+1,i0+2,i0+3))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces)
    return obj(me,name,m or M['frond'],loc,(pitch,0,yaw),smooth=False)
def palm(x,y,h,s,lean=0.06):
    # a curved trunk, ringed, in segments
    # one smooth curved tube, swelling at the base
    bm_=bmesh.new(); rings=[]; seg=14; n=24; sgn=(1 if x<0 else -1)
    for k in range(n+1):
        t=k/n; z=h*t; cx=lean*h*t*t*sgn; r=(0.17+0.12*max(0,1-t*6)**2-0.05*t)*s
        rings.append([bm_.verts.new((cx+math.cos(a*2*math.pi/seg)*r,math.sin(a*2*math.pi/seg)*r,z)) for a in range(seg)])
    for k in range(n):
        for a in range(seg): bm_.faces.new((rings[k][a],rings[k][(a+1)%seg],rings[k+1][(a+1)%seg],rings[k+1][a]))
    me=bpy.data.meshes.new('trunk'); bm_.to_mesh(me); bm_.free(); obj(me,'trunk',M['trunk'],(x,y,0),smooth=True)
    tx=x+lean*h*sgn
    sphere('crown',0.26*s,(tx,y,h-0.1),M['crown'],(1,1,1.5),2)
    for k in range(18):
        frond('fr',(tx,y,h+0.1),2.9*s+random.random()*0.7,k/18*6.28+random.random()*0.3,math.radians(-15+random.random()*60),droop=0.32+random.random()*0.25)
for (x,y,h,s) in [(-6.4,VD+4.8,8.2,1.2),(6.6,VD+3.8,9.0,1.25),(-10.5,VD+1.0,7.4,1.1),(10.8,VD+2.5,7.8,1.1),(-8.5,VD+9.5,6.2,1.0),(8.8,VD+10.5,6.6,1.0)]:
    palm(x,y,h,s)
# bougainvillea climbing the arcade piers and spilling over the gallery rail
def cardmesh(name,cx,cy,cz,n,spread,size,mat_):
    # a cloud of small flat cards, each turned at random: papery bracts or leaves
    verts=[];faces=[]
    for k in range(n):
        c=Vector((cx+random.gauss(0,spread),cy+random.gauss(0,spread*0.5),cz+random.gauss(0,spread*0.6)))
        e=Euler((random.uniform(0,6.28),random.uniform(0,6.28),random.uniform(0,6.28)))
        s_=size*(0.6+random.random()*0.8)
        q=[Vector((-s_,-s_*0.7,0)),Vector((s_,-s_*0.7,0)),Vector((s_*0.7,s_*0.8,0)),Vector((-s_*0.7,s_*0.8,0))]
        i0=len(verts)
        for v_ in q: v_.rotate(e); verts.append(tuple(c+v_))
        faces.append((i0,i0+1,i0+2,i0+3))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); return obj(me,name,mat_)
def cluster(cx,cy,cz,n,spread,m=None):
    # bougainvillea: dark leaves underneath, a spill of magenta bracts on top
    cardmesh('bleaf',cx,cy-0.04,cz,int(n*1.2),spread*1.05,0.045,M['bleaf'])
    cardmesh('bougie',cx,cy+0.02,cz,n*3,spread,0.03,m or M['petal'])
for i in range(6):
    x=-HW/2+BAY*i
    if abs(x)<1: continue
    for z in [0.3,0.7,1.1,1.5,1.9,2.3,2.7,3.1,3.4]: cluster(x+random.uniform(-.2,.2),VD+0.32,z,34,0.2)
for k in range(60): cluster(-HW/2+random.random()*HW,VD+0.25,G1+0.75+random.random()*0.5,30,0.22)

# beds: low shrubs with hibiscus, ferns
for s in(-1,1):
    for k in range(34):
        sx=s*4.3+random.uniform(-2,2); sy=VD+6.5+random.uniform(-4.6,4.6)
        for q in range(9): frond('palmetto',(sx,sy,0.34),0.8+random.random()*0.7,q/9*6.28+random.random(),math.radians(20+random.random()*45),droop=0.55)
    for k in range(0): frond('fern',(s*4.3+random.uniform(-2,2),VD+6.5+random.uniform(-4.5,4.5),0.4),0.7+random.random()*0.4,random.random()*6.28,math.radians(30+random.random()*30))
# potted palms flanking the steps
for s in(-1,1):
    cylinder('pot',0.38,0.3,0.7,(s*2.1,VD+1.0,0.35),M['terracotta'],40)
    for k in range(12): frond('pf',(s*2.1,VD+1.0,0.72),1.3+random.random()*0.4,k/12*6.28,math.radians(20+random.random()*40),droop=0.5)
for s in(-1,1):
    cube('gwall',(22,0.4,2.3),(s*(HW/2+1.0+11),VD+0.6,1.15),M['stucco'],0.01); cube('gcap',(22,0.5,0.1),(s*(HW/2+1.0+11),VD+0.6,2.33),M['trim'],0.01)
    for k in range(10): palm(s*(9+k*1.6+random.random()),VD-1.5-random.random()*4,6.5+random.random()*3,1.05)
# distant hedge and palms so the edges are green, not empty
for (x,y,h) in [(-17,-4,10),(16,-6,11),(-20,6,9),(19,4,9.5)]: palm(x,y,h,1.2)

# ---------------- light ----------------
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes['Background']
sk=nt.nodes.new('ShaderNodeTexSky')
for t in('MULTIPLE_SCATTERING','NISHITA','HOSEK_WILKIE'):
    try: sk.sky_type=t; break
    except: pass
try: sk.sun_elevation=math.radians(17); sk.sun_rotation=math.radians(215); sk.air_density=1.2; sk.dust_density=2.5
except: pass
nt.links.new(sk.outputs['Color'],bg.inputs['Color']); bg.inputs['Strength'].default_value=0.32
sun=bpy.data.lights.new('sun','SUN'); sun.energy=6.5; sun.angle=math.radians(1.2); sun.color=(1.0,0.8,0.6)
so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so)
so.rotation_euler=Euler((math.radians(72),0,math.radians(-135)))   # late sun from the front left, raking the facade
# haze over the whole court so the sun turns into beams through the palms
hz=cube('haze',(50,34,16),(0,6,8),M['stucco'],0)
vm=bpy.data.materials.new('hazevol'); vm.use_nodes=True; nt=vm.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
pv=nt.nodes.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value=0.0035; pv.inputs['Anisotropy'].default_value=0.6; pv.inputs['Color'].default_value=(1,0.98,0.95,1)
nt.links.new(pv.outputs[0],nt.nodes['Material Output'].inputs['Volume']); vm['role']='haze'; hz.data.materials[0]=vm
# ---------------- camera ----------------
cd=bpy.data.cameras.new('cam'); cd.sensor_width=36
cam=bpy.data.objects.new('cam',cd); sc.collection.objects.link(cam); sc.camera=cam
PORT=RH>RW
if PORT:
    cd.lens=24; cd.sensor_fit='VERTICAL'; cd.sensor_height=36
    cam.location=(0.0,VD+10.0,1.5); cam.rotation_euler=Euler((math.radians(100),0,math.radians(180)))
else:
    cd.lens=22; cam.location=(0.0,VD+15.5,1.5); cam.rotation_euler=Euler((math.radians(96),0,math.radians(180)))

# ---------------- render ----------------
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.render.resolution_x=RW; sc.render.resolution_y=RH; sc.render.resolution_percentage=100
sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True
try: sc.cycles.denoiser='OPENIMAGEDENOISE'
except: pass
sc.cycles.max_bounces=5; sc.cycles.diffuse_bounces=3; sc.cycles.glossy_bounces=2; sc.cycles.transmission_bounces=4; sc.cycles.transparent_max_bounces=12
sc.cycles.volume_bounces=0; sc.cycles.volume_step_rate=4.0; sc.cycles.sample_clamp_indirect=6
try: sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
except: pass
sc.view_settings.exposure=-0.25
sc.render.image_settings.file_format='PNG'
if MASK:
    # R = song accent flowers, G = palm fronds (they sway), B = sky
    def em(rgb):
        m=bpy.data.materials.new('em'); m.use_nodes=True; nt=m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
        e=nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value=(*rgb,1); e.inputs['Strength'].default_value=1
        nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs['Surface']); return m
    BLK,RED=em((0,0,0)),em((1,0,0))
    GRN=em((0,1,0))
    for o in sc.objects:
        if o.type!='MESH' or not o.data.materials: continue
        r=o.data.materials[0].get('role','base')
        if r=='haze': o.hide_render=True; continue
        o.data.materials[0]=RED if r=='accent' else GRN if r=='frond' else BLK
    for l in list(wd.node_tree.links):
        if l.to_node.name=='Background': wd.node_tree.links.remove(l)
    wd.node_tree.nodes['Background'].inputs['Color'].default_value=(0,0,1,1); wd.node_tree.nodes['Background'].inputs['Strength'].default_value=1
    for o in sc.objects:
        if o.type=='LIGHT': o.hide_render=True
    sc.cycles.samples=16; sc.cycles.use_denoising=False; sc.cycles.max_bounces=0; sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=0
    try: sc.view_settings.look='None'
    except: pass
sc.render.filepath=OUT+('_mask' if MASK else '')+'.png'
bpy.ops.render.render(write_still=True)
spots={'door':(0,-0.2,1.5),'doorTL':(-DWd/2,0,DHd+DR),'doorBR':(DWd/2,0,0)}
res={}
for k,v in spots.items():
    c=world_to_camera_view(sc,cam,Vector(v)); res[k]=[round(c.x,4),round(1-c.y,4)]
json.dump({'w':RW,'h':RH,'spots':res},open(OUT+'_spots.json','w'))
print('done',sc.render.filepath)
