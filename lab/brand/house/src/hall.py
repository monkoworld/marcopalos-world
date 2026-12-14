# Casa Palos: the hall inside the front door. A white rotunda in haze, a beam through the oculus onto a brass compass,
# four arched doorways, each glowing with the room behind it: Music, Watch, Shows, Story.
# Usage: python3 hall.py <out_prefix> <width> <height> <samples> [mask]
exec(open(__file__.replace('hall.py','lib.py')).read())

M={}
M['plaster']=mat('plaster',(0.95,0.94,0.92),0.9,bump=0.006)
M['trim']=mat('trim',(0.96,0.95,0.93),0.45)
M['brass']=mat('brass',(0.78,0.6,0.32),0.25,1.0)
M['dark']=mat('darkwood',img='darkwood.png',rough=0.45,scale=1.4)
M['wood']=mat('wood',img='wood.png',rough=0.5,scale=1.4)
M['black']=mat('black',(0.02,0.02,0.02),0.35)
M['cream']=mat('cream',(0.88,0.84,0.77),0.85)
M['velvet']=mat('velvet',(0.42,0.03,0.05),0.9)
M['paper']=mat('paperm',(0.92,0.9,0.84),0.9)
M['red']=mat('pin',(0.75,0.05,0.05),0.4)
M['green']=mat('lampgreen',(0.05,0.3,0.15),0.25)
# marble floor: white with soft grey veining, polished
mm=bpy.data.materials.new('marble'); mm.use_nodes=True; nt=mm.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=0.12
n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.2; n.inputs['Detail'].default_value=12; n.inputs['Distortion'].default_value=4
w_=nt.nodes.new('ShaderNodeTexWave'); w_.inputs['Scale'].default_value=0.6; w_.inputs['Distortion'].default_value=12
nt.links.new(n.outputs['Fac'],w_.inputs['Vector'])
rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=0.0; rp.color_ramp.elements[0].color=(0.62,0.6,0.58,1); rp.color_ramp.elements[1].position=0.18; rp.color_ramp.elements[1].color=(0.95,0.94,0.92,1)
nt.links.new(w_.outputs['Fac'],rp.inputs['Fac']); nt.links.new(rp.outputs['Color'],b.inputs['Base Color']); mm['role']='base'; M['marble']=mm
c=bpy.data.materials.new('sheer'); c.use_nodes=True; nt=c.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tl=nt.nodes.new('ShaderNodeBsdfTranslucent'); df=nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value=(0.95,0.94,0.92,1)
m1=nt.nodes.new('ShaderNodeMixShader'); m1.inputs['Fac'].default_value=0.45; nt.links.new(tl.outputs[0],m1.inputs[1]); nt.links.new(df.outputs[0],m1.inputs[2])
m2=nt.nodes.new('ShaderNodeMixShader'); m2.inputs['Fac'].default_value=0.7; nt.links.new(tr.outputs[0],m2.inputs[1]); nt.links.new(m1.outputs[0],m2.inputs[2])
nt.links.new(m2.outputs[0],nt.nodes['Material Output'].inputs['Surface']); c['role']='curtain'; M['sheer']=c
def emis(name,rgb,st):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
    e=nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value=(*rgb,1); e.inputs['Strength'].default_value=st
    nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs['Surface']); m['role']='base'; return m
def boolcut(target,cutter):
    cutter.hide_render=True; cutter.hide_viewport=True
    bo=target.modifiers.new('b','BOOLEAN'); bo.operation='DIFFERENCE'; bo.object=cutter

R=7.0; HT=7.2; TH=0.5
# round wall
bm_=bmesh.new(); seg=128
o_=[bm_.verts.new((math.cos(a*2*math.pi/seg)*(R+TH),math.sin(a*2*math.pi/seg)*(R+TH),z)) for z in(0,HT) for a in range(seg)]
i_=[bm_.verts.new((math.cos(a*2*math.pi/seg)*R,math.sin(a*2*math.pi/seg)*R,z)) for z in(0,HT) for a in range(seg)]
for a in range(seg):
    b2=(a+1)%seg
    bm_.faces.new((o_[a],o_[b2],o_[seg+b2],o_[seg+a])); bm_.faces.new((i_[a],i_[seg+a],i_[seg+b2],i_[b2]))
    bm_.faces.new((o_[seg+a],o_[seg+b2],i_[seg+b2],i_[seg+a])); bm_.faces.new((o_[a],i_[a],i_[b2],o_[b2]))
me=bpy.data.meshes.new('wall'); bm_.to_mesh(me); bm_.free(); wall=obj(me,'wall',M['plaster'],smooth=True)
# floor and compass
cylinder('floor',R+0.6,R+0.6,0.1,(0,0,-0.05),M['marble'],128)
def annulus(r0,r1,z,m):
    bm_=bmesh.new(); n=128
    a_=[bm_.verts.new((math.cos(k*2*math.pi/n)*r0,math.sin(k*2*math.pi/n)*r0,z)) for k in range(n)]
    b_=[bm_.verts.new((math.cos(k*2*math.pi/n)*r1,math.sin(k*2*math.pi/n)*r1,z)) for k in range(n)]
    for k in range(n): bm_.faces.new((a_[k],a_[(k+1)%n],b_[(k+1)%n],b_[k]))
    me=bpy.data.meshes.new('ring'); bm_.to_mesh(me); bm_.free(); return obj(me,'ring',m)
annulus(2.24,2.3,0.003,M['brass']); annulus(1.66,1.7,0.003,M['brass']); annulus(0.3,0.33,0.004,M['brass'])
for k in range(8):
    L=2.2 if k%2==0 else 1.4; a=k*math.pi/4
    verts=[(0,0,0.006),(math.cos(a)*L,math.sin(a)*L,0.006),(math.cos(a+0.12)*0.32,math.sin(a+0.12)*0.32,0.006)]
    me=bpy.data.meshes.new('pt'); me.from_pydata(verts,[],[(0,1,2)]); obj(me,'pt',M['brass'])
    verts=[(0,0,0.006),(math.cos(a-0.12)*0.32,math.sin(a-0.12)*0.32,0.006),(math.cos(a)*L,math.sin(a)*L,0.006)]
    me=bpy.data.meshes.new('pt'); me.from_pydata(verts,[],[(0,1,2)]); obj(me,'pt',M['black' if k%2 else 'brass'])
# dome with an oculus
bm_=bmesh.new(); bmesh.ops.create_uvsphere(bm_,u_segments=96,v_segments=48,radius=R+0.2)
bmesh.ops.delete(bm_,geom=[v for v in bm_.verts if v.co.z<-0.01],context='VERTS')
me=bpy.data.meshes.new('dome'); bm_.to_mesh(me); bm_.free(); dome=obj(me,'dome',M['plaster'],(0,0,HT),smooth=True); dome.scale=(1,1,0.55)
sd=dome.modifiers.new('s','SOLIDIFY'); sd.thickness=0.3
boolcut(dome,cylinder('ocut',1.3,1.3,8,(0,0,HT+3),M['plaster'],64))
cylinder('ocRing',1.45,1.45,0.2,(0,0,HT+0.55*(R+0.2)-0.25),M['trim'],64)
cube('cornice',(0.01,0.01,0.01),(0,0,0),M['trim'])
cylinder('corniceRing',R+0.05,R+0.05,0.25,(0,0,HT),M['trim'],128)
bpy.data.objects['corniceRing'].modifiers.new('s','SOLIDIFY')
# the four doorways
DOORS=[('music',40),('watch',13),('shows',-13),('story',-40)]
DW,DH=1.9,3.4; DR=DW/2
def P(theta,u,d,z):
    # local frame of a doorway: u across (to the right as seen from the centre), d deeper beyond the wall
    t=math.radians(theta); ax=Vector((math.sin(t),-math.cos(t),0)); ux=Vector((math.cos(t),math.sin(t),0))
    p=ax*(R+d)+ux*u; return (p.x,p.y,z)
def rotz(theta): return math.radians(theta)
for o in sc.objects: o['room']=''
for key,th in DOORS:
    c1=cube('dcut',(DW,3,DH),P(th,0,0.2,DH/2-0.01),M['plaster'],0,(0,0,rotz(th)))
    c2=cylinder('dcarc',DR,DR,3,P(th,0,0.2,DH),M['plaster'],64,(math.pi/2,0,rotz(th)))
    boolcut(wall,c1); boolcut(wall,c2)
    # architrave around the arch
    for s in(-1,1): cube('jamb',(0.14,0.1,DH),P(th,s*(DW/2+0.07),-0.04,DH/2),M['trim'],0.01,(0,0,rotz(th)))
    cube('key',(0.3,0.16,0.42),P(th,0,-0.05,DH+DR+0.12),M['trim'],0.01,(0,0,rotz(th)))
    cube('threshold',(DW+0.2,TH+0.1,0.03),P(th,0,TH/2,0.015),M['brass'],0.004,(0,0,rotz(th)))
    # the room beyond: a box 4.4 wide, 4.5 deep
    RD=4.5; RW_=4.4; RH_=4.6; base=TH
    cube('rfloor',(RW_,RD,0.1),P(th,0,base+RD/2,-0.05),M['dark'],0,(0,0,rotz(th)))
    WC={'music':(0.72,0.42,0.2),'watch':(0.32,0.035,0.05),'shows':(0.1,0.18,0.3),'story':(0.25,0.32,0.22)}[key]
    rw=mat('rw_'+key,WC,0.85)
    cube('rback',(RW_,0.2,RH_),P(th,0,base+RD,RH_/2),rw,0,(0,0,rotz(th)))
    for s in(-1,1): cube('rside',(0.2,RD,RH_),P(th,s*RW_/2,base+RD/2,RH_/2),rw,0,(0,0,rotz(th)))
    cube('rceil',(RW_,RD,0.2),P(th,0,base+RD/2,RH_),rw,0,(0,0,rotz(th)))
    def lamp(color,energy,d,z,size=2.0):
        l=bpy.data.lights.new('rl','AREA'); l.energy=energy; l.color=color; l.size=size
        lo=bpy.data.objects.new('rl',l); sc.collection.objects.link(lo); lo.location=P(th,0,base+d,z); lo.rotation_euler=Euler((0,0,0))
        return lo
    if key=='music':
        # shelves of records and a turntable on a cabinet, warm amber light
        cube('cab',(2.2,0.6,0.8),P(th,0,base+RD-0.45,0.4),M['wood'],0.01,(0,0,rotz(th)))
        cube('tt',(0.5,0.4,0.1),P(th,-0.4,base+RD-0.45,0.85),M['black'],0.01,(0,0,rotz(th)))
        cylinder('plat',0.17,0.17,0.02,P(th,-0.4,base+RD-0.45,0.91),M['black'],48)
        for row in range(3):
            cube('shelf',(3.6,0.35,0.04),P(th,0,base+RD-0.2,1.5+row*0.75),M['dark'],0.004,(0,0,rotz(th)))
            for k in range(40):
                col=random.choice([(0.8,0.3,0.2),(0.15,0.3,0.5),(0.9,0.8,0.6),(0.2,0.2,0.2),(0.85,0.55,0.15),(0.5,0.15,0.25)])
                cube('lp',(0.015,0.31,0.31),P(th,-1.75+k*0.088,base+RD-0.2,1.5+row*0.75+0.17),mat('lp',col,0.5),0.002,(0,random.uniform(-.08,.08),rotz(th)))
        lamp((1,0.66,0.35),1600,2.2,4.3,2.5)
    elif key=='watch':
        # velvet drapes either side of a glowing screen, a projector beam through the haze
        uvplane('screen',2.8,1.6,P(th,0,base+RD-0.12,2.1),emis('scr',(0.75,0.85,1.0),2.2),(math.pi/2,0,rotz(th)+math.pi))
        for s in(-1,1):
            for k in range(7): cylinder('drape',0.12,0.12,RH_,P(th,s*(1.55+k*0.09),base+RD-0.3,RH_/2),M['velvet'],16)
        cube('valance',(RW_,0.3,0.5),P(th,0,base+RD-0.3,RH_-0.25),M['velvet'],0.04,(0,0,rotz(th)))
        for k in range(3): cube('seat',(1.2,0.7,0.5),P(th,(k-1)*1.3,base+1.6,0.25),M['velvet'],0.08,(0,0,rotz(th)))
        sl=bpy.data.lights.new('proj','SPOT'); sl.energy=1800; sl.spot_size=math.radians(22); sl.color=(0.85,0.9,1); sl.shadow_soft_size=0.02
        so=bpy.data.objects.new('proj',sl); sc.collection.objects.link(so); so.location=P(th,0,base+0.3,3.6)
        t=math.radians(th); so.rotation_euler=Euler((math.radians(80),0,t+math.pi))
        lamp((0.6,0.15,0.18),400,2.2,4.3)
    elif key=='shows':
        # a briefing board of city pins joined by red thread, a brass globe on a stand, cool light
        uvplane('board',3.2,1.9,P(th,0,base+RD-0.12,2.2),M['cream'],(math.pi/2,0,rotz(th)+math.pi))
        pins=[(-1.3,2.8),(-0.8,2.4),(-0.2,2.9),(0.4,2.1),(0.9,2.6),(1.3,1.7),(-0.5,1.6),(0.1,1.5)]
        for k,(u,z) in enumerate(pins):
            sphere('pin',0.035,P(th,u,base+RD-0.16,z),M['red'],(1,1,1),1)
            uvplane('card',0.32,0.22,P(th,u+0.15,base+RD-0.135,z-0.14),M['paper'],(math.pi/2,0,rotz(th)+math.pi))
        for a_,b_ in zip(pins,pins[1:]):
            A=Vector(P(th,a_[0],base+RD-0.17,a_[1])); B=Vector(P(th,b_[0],base+RD-0.17,b_[1])); mid=(A+B)/2; d=B-A
            o=cylinder('thread',0.006,0.006,d.length,tuple(mid),M['red'],6); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        cylinder('gstand',0.05,0.12,1.0,P(th,1.2,base+1.8,0.5),M['brass'],24)
        sphere('globe',0.38,P(th,1.2,base+1.8,1.35),mat('sea',(0.2,0.35,0.4),0.3),(1,1,1),3)
        tor=bpy.data.meshes.new('mer'); bm_=bmesh.new(); bmesh.ops.create_circle(bm_,segments=64,radius=0.44); bm_.to_mesh(tor); bm_.free()
        mo=obj(tor,'mer',M['brass'],P(th,1.2,base+1.8,1.35),(math.pi/2,0.4,rotz(th))); sk_=mo.modifiers.new('sk','SKIN')
        for v in mo.data.skin_vertices[0].data: v.radius=(0.015,0.015)
        cube('table',(2.0,1.0,0.06),P(th,-0.6,base+1.8,0.85),M['dark'],0.01,(0,0,rotz(th)))
        for a in(-0.9,0.9): cube('tleg',(0.06,0.9,0.85),P(th,-0.6+a,base+1.8,0.42),M['dark'],0.01,(0,0,rotz(th)))
        for k in range(4): cube('dossier',(0.3,0.4,0.02),P(th,-1.1+k*0.35,base+1.7,0.9+k*0.005),mat('manila',(0.8,0.66,0.42),0.8),0.003,(0,0,rotz(th)+random.uniform(-.3,.3)))
        lamp((0.55,0.75,1.0),1200,2.2,4.3)
    else:
        # the writing desk: green banker's lamp, stacks of journals, a typewriter
        cube('desk',(2.2,1.0,0.06),P(th,0,base+RD-1.0,0.78),M['wood'],0.01,(0,0,rotz(th)))
        for a in(-1,1):
            for b_ in(-1,1): cube('dl',(0.06,0.06,0.78),P(th,a*1.0,base+RD-1.0+b_*0.42,0.39),M['wood'],0.004,(0,0,rotz(th)))
        cube('lampbase',(0.12,0.12,0.25),P(th,0.6,base+RD-0.8,0.93),M['brass'],0.01,(0,0,rotz(th)))
        cube('shade',(0.45,0.16,0.1),P(th,0.6,base+RD-0.85,1.1),M['green'],0.03,(0,0,rotz(th)))
        bl=bpy.data.lights.new('bank','POINT'); bl.energy=40; bl.color=(1,0.8,0.5); bl.shadow_soft_size=0.05
        bo=bpy.data.objects.new('bank',bl); sc.collection.objects.link(bo); bo.location=P(th,0.6,base+RD-0.85,1.0)
        for k in range(6):
            col=random.choice([(0.35,0.12,0.08),(0.12,0.2,0.3),(0.4,0.3,0.15),(0.15,0.25,0.15)])
            cube('journal',(0.32,0.24,0.05),P(th,-0.6,base+RD-0.95,0.83+k*0.05),mat('j',col,0.6),0.006,(0,0,rotz(th)+random.uniform(-.2,.2)))
        cube('open1',(0.3,0.42,0.01),P(th,0.0,base+RD-1.2,0.815),M['paper'],0.002,(0,0,rotz(th)+0.1))
        cube('open2',(0.3,0.42,0.01),P(th,0.31,base+RD-1.2,0.815),M['paper'],0.002,(0,0,rotz(th)+0.1))
        for row in range(4):
            cube('bshelf',(3.4,0.32,0.03),P(th,0,base+RD-0.2,1.5+row*0.65),M['dark'],0.004,(0,0,rotz(th)))
            for k in range(36):
                col=random.choice([(0.35,0.12,0.08),(0.12,0.2,0.3),(0.4,0.3,0.15),(0.85,0.8,0.7),(0.15,0.25,0.15)])
                hgt=0.38+random.random()*0.18
                cube('bk',(0.07,0.26,hgt),P(th,-1.6+k*0.09,base+RD-0.2,1.5+row*0.65+hgt/2),mat('b',col,0.6),0.003,(0,0,rotz(th)))
        lamp((1,0.78,0.5),1100,2.2,4.3)
    # one sheer curtain pulled to the side of each doorway, lifting in the draught
    nx,nz=24,60; verts=[];faces=[]
    for j in range(nz+1):
        t=j/nz
        for i in range(nx+1):
            u=i/nx; x_=-DW/2-0.25+u*0.95+0.25*t*t; y_=-0.12-0.35*t*t*(0.6+0.4*math.sin(u*3+t*4))+0.05*math.sin(u*18+t*3)
            verts.append((x_,y_,DH+DR+0.1-t*(DH+DR+0.05)))
    for j in range(nz):
        for i in range(nx): a=j*(nx+1)+i; faces.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new('curtain'); me.from_pydata(verts,[],faces)
    co=obj(me,'curtain',M['sheer'],P(th,0,0,0),(0,0,rotz(th)),smooth=True)
    for o in list(sc.objects):
        if o.get('room') is None and o.type in('MESH','LIGHT') and o.name not in('wall','floor','dome'): o['room']=key
# columns between doors, round, with base and capital
for th in(-58,-26.5,0,26.5,58):
    x,y,_=P(th,0,-0.7,0)
    cylinder('col',0.3,0.26,HT-0.6,(x,y,(HT-0.6)/2+0.3),M['trim'],48)
    cube('cbase',(0.8,0.8,0.3),(x,y,0.15),M['trim'],0.02,(0,0,rotz(th))); cube('ccap',(0.78,0.78,0.3),(x,y,HT-0.15),M['trim'],0.02,(0,0,rotz(th)))
# ---------------- light ----------------
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(0.9,0.94,1,1); bg.inputs['Strength'].default_value=1.0
sun=bpy.data.lights.new('sun','SUN'); sun.energy=14.0; sun.angle=math.radians(1.0); sun.color=(1,0.92,0.8)
so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so); so.rotation_euler=Euler((math.radians(14),0,math.radians(200)))
fill=bpy.data.lights.new('fill','AREA'); fill.energy=2600; fill.size=8; fill.color=(1,0.97,0.93)
fo=bpy.data.objects.new('fill',fill); sc.collection.objects.link(fo); fo.location=(0,6,5.5); fo.rotation_euler=Euler((math.radians(40),0,0))
hz=cube('haze',(2*R+12,2*R+12,HT+5),(0,0,(HT+5)/2),M['plaster'],0)
vm=bpy.data.materials.new('hazevol'); vm.use_nodes=True; nt=vm.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
pv=nt.nodes.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value=0.016; pv.inputs['Anisotropy'].default_value=0.55; pv.inputs['Color'].default_value=(1,0.98,0.95,1)
nt.links.new(pv.outputs[0],nt.nodes['Material Output'].inputs['Volume']); vm['role']='haze'; hz.data.materials[0]=vm
# ---------------- camera ----------------
cd=bpy.data.cameras.new('cam'); cd.lens=17; cd.sensor_width=36
cam=bpy.data.objects.new('cam',cd); sc.collection.objects.link(cam); sc.camera=cam
cam.location=(0,5.2,1.6); cam.rotation_euler=Euler((math.radians(97),0,math.radians(180)))
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.render.resolution_x=RW; sc.render.resolution_y=RH; sc.render.resolution_percentage=100
sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True
try: sc.cycles.denoiser='OPENIMAGEDENOISE'
except: pass
sc.cycles.max_bounces=5; sc.cycles.diffuse_bounces=3; sc.cycles.glossy_bounces=2; sc.cycles.transmission_bounces=4; sc.cycles.transparent_max_bounces=10
sc.cycles.volume_bounces=0; sc.cycles.volume_step_rate=4.0; sc.cycles.sample_clamp_indirect=6
try: sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
except: pass
sc.view_settings.exposure=0.55
sc.render.image_settings.file_format='PNG'
if MASK:
    # R = which doorway (music .25, watch .5, shows .75, story 1), G = sheer curtains
    def em(rgb):
        m=bpy.data.materials.new('em'); m.use_nodes=True; nt=m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
        e=nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value=(*rgb,1); e.inputs['Strength'].default_value=1
        nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs['Surface']); return m
    IDX={'music':.25,'watch':.5,'shows':.75,'story':1.0}
    CACHE={}
    for o in sc.objects:
        if o.type!='MESH' or not o.data.materials: continue
        r=o.data.materials[0].get('role','base')
        if r=='haze': o.hide_render=True; continue
        g_=1.0 if r=='curtain' else 0.0
        rk=o.get('room'); rv=IDX.get(rk,0) if (rk and r!='curtain' and o.name.split('.')[0] not in('jamb','key','threshold')) else 0
        k=(rv,g_)
        if k not in CACHE: CACHE[k]=em((rv,g_,0))
        for i in range(len(o.data.materials)): o.data.materials[i]=CACHE[k]
    bg.inputs['Color'].default_value=(0,0,0,1)
    for o in sc.objects:
        if o.type=='LIGHT': o.hide_render=True
    sc.cycles.samples=16; sc.cycles.use_denoising=False; sc.cycles.max_bounces=0; sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=0
    try: sc.view_settings.look='None'
    except: pass
    sc.cycles.filter_width=0.01
sc.render.filepath=OUT+('_mask' if MASK else '')+'.png'
bpy.ops.render.render(write_still=True)
res={}
for key,th in DOORS:
    c_=world_to_camera_view(sc,cam,Vector(P(th,0,0,1.6))); res[key]=[round(c_.x,4),round(1-c_.y,4)]
    c_=world_to_camera_view(sc,cam,Vector(P(th,0,0,DH+DR+0.6))); res[key+'Top']=[round(c_.x,4),round(1-c_.y,4)]
json.dump({'w':RW,'h':RH,'spots':res},open(OUT+'_spots.json','w'))
print('done',sc.render.filepath)
