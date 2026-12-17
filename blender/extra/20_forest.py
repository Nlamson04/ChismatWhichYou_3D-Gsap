def plume(B,x,y,z,L,a,drop,sag,w,k,twist):
 pts=[];uv=[];faces=[]
 # Curved branch ribbons have their own local pitch, roll and texture variation.
 for j in range(5):
  t=j/4;dx=t*L;dz=-drop*t-sag*sin(t*pi)
  for s in (-1,1):
   v=s*w*(.76+.21*sin(pi*t))
   pts.append((x+dx*cos(a)-v*sin(a)*cos(twist),y+dx*sin(a)+v*cos(a)*cos(twist),z+dz+v*sin(twist)))
   uv.append((.5*(k%2)+.002+.496*t,.5*(1-k//2)+(.498 if s>0 else .002)))
  if j:
   i=2*j;faces.append((i-2,i,i+1,i-1))
 patch(B,pts,faces,0xffffff,False,uv)
def canopy(hero):
 B=Batch('Epicea' if hero else 'Foret')
 pos=(0,0,0) if hero else (13,-1,0)
 layers=22 if hero else 15
 for i in range(layers):
  t=i/layers;H=1.23+7.86*t
  count=int(15-6*t) if hero else int(11-6*t)
  for j in range(count):
   a=j*tau/count+.94*i+U(-.16,.16)
   L=(3.03*(1-t)**.835+.137)*U(.8,1.077)
   if not hero:L*=.815
   h=H+U(-.24,.21)
   drop=L*U(.02,.222)
   for s in (-1,1):
    plume(B,0,0,h,L,a,drop,.118*L,.317*L,rnd.choice([0,2,1,3]) if s==1 else rnd.choice([0,2]),s*U(.27,.93))
   for q in range(5 if hero else 2):
    u=U(.32,.82)
    tilt=a+(-1)**q*U(.25,.88)
    size=L*(1-u)*U(.8,1.31)
    plume(B,L*u*cos(a),L*u*sin(a),h-u*drop-.118*L*sin(u*pi)+.038,size,tilt,U(-.23,.45)*size,.12*size,.46*size,rnd.choice([0,1,2,3]),U(-1.37,1.37))
 emit(B,pos,leaf=True)
def baubles():
 B=Batch('Noel')
 lathe(B,oak,(0,0,0),[(0,.196),(3,.127),(9.335,.022)])
 for i in range(12):
  t=i/12;r=3.07*(1-t)**.846+.042;h=.98+t*7.99
  count=int(12+16*r)
  for j in range(count):
   a=j*tau/count+.84*i;R=r*U(.956,1.07);z=h-.205*sin(a*5+1.7*i)+U(-.12,.12)
   x=R*cos(a);y=R*sin(a)
   sparkle(B,x,y,z,U(.423,.87),rnd.choice([0,0,0,2,3]))
   if j%5==2:
    size=U(.075,.163)
    egg(B,rnd.choice([gold,gilt,red,red,ruby]),x,y,z-size-.12,size,n=10)
    bar(B,gold,(x,y,z-.152),(x,y,z+.014),.027,n=5)
    sparkle(B,x-.4*size,y-.87*size,z-.46*size-.12,.17)
 for i in range(430):
  t=U(.05,.99);a=U(0,tau);r=(3.1*(1-t)**.848)*U(.45,1.03)
  sparkle(B,r*cos(a),r*sin(a),.98+t*7.97,U(.245,.655),0)
 for i in range(16):
  a=i*pi/8
  r=.79 if i%4==0 else (.533 if i%2==0 else .32)
  v=(sin(a)*r,0,9.32+cos(a)*r)
  p=[(sin(a+q)*.117,-.021,9.32+cos(a+q)*.117) for q in (-.29,.29)]
  patch(B,[v,*p,(0,-.18,9.32),(0,.063,9.32)],[(0,1,3),(2,0,3),(1,2,3),(0,2,4),(1,0,4),(2,1,4)],gilt if i%2==0 else glow)
  sparkle(B,v[0],-.03,v[2],.39,0)
 sparkle(B,0,-.21,9.32,4.2);sparkle(B,0,-.25,9.32,1.45,2)
 for i in range(13):
  a=i*.495;r=U(1.92,2.56)
  x=r*sin(a);y=-r*cos(a);d=U(.39,.9);h=U(.42,.86)
  c=rnd.choice([red,ruby,pine,0xd6a665])
  box(B,c,x,y,h*.5,d,d*.84,h)
  box(B,c,x,y,h,d*1.058,d*.894,.125)
  box(B,gold,x,y,h*.5,d*.155,d*.91,h+.156)
  box(B,gold,x,y,h*.5,d*1.075,d*.144,h+.169)
  for s in (-1,1):hoop(B,gilt,x+s*.078,y,h+.14,.088,.017,n=10)
 emit(B,(0,0,0))
canopy(True)
canopy(False)
baubles()
def friend():
 B=Batch('Neige')
 egg(B,snow,0,0,.654,.745,.69,.72,26,.049)
 egg(B,0xe0ebf9,-.069,-.023,1.464,.579,.531,.632,26,.04)
 egg(B,0xf4f5fc,-.096,-.056,2.19,.484,.467,.482,28,.043)
 for i in range(3):egg(B,coal,-.081,-.548,1.12+i*.257,.063,.051,.06,10,.07)
 for s in (-1,1):
  egg(B,coal,s*.183-.107,-.485,2.278,.048,.037,.05,12,.07)
  egg(B,gilt,s*.183-.124,-.513,2.29,.012,n=6)
 for i in range(-3,4):egg(B,coal,i*.069-.106,-.477+.003*i*i,1.992+.008*i*i,.025,n=8)
 lathe(B,0xef732a,(-.103,-.472,2.152),[(0,.084),(.12,.068),(.154,.071),(.255,.038),(.359,.008)],12,(-.47,-1,.075))
 # Knit scarf, raised ribs, long folded tail and fringe.
 for i in range(4):lathe(B,ruby if i==1 else red,(-.085,-.039,1.755+i*.054),[(0,.493),(.054,.511),(.081,.494)],28,(.061,.022,1))
 for i in range(13):
  dx=i*.016
  thread(B,ruby if i%3==0 else red,[(.017+dx,-.483,1.88),(.129+dx,-.58,1.61),(.11+dx,-.542,1.34),(.182+dx,-.609,1.186)],.016,5)
  bar(B,red,(.18+dx,-.609,1.186),(.193+dx,-.61,U(1.013,1.106)),.009,n=4)
 for i in range(2):bar(B,gold,(.17,-.635,1.22+.036*i),(.38,-.625,1.22+.036*i),.012)
 lathe(B,iron,(-.119,-.064,2.522),[(0,.576),(.031,.61),(.065,.569),(.077,.381),(.164,.364),(.626,.414),(.658,.389)],30,(-.125,.02,1))
 lathe(B,snow,(-.194,-.056,3.16),[(0,.411),(.037,.406),(.089,.326),(.119,.171)],24,(-.125,.02,1))
 lathe(B,ruby,(-.143,-.062,2.654),[(0,.378),(.148,.387)],30,(-.125,.02,1))
 for i in range(3):
  egg(B,red,.092+.055*i,-.366,2.735+.052*(i%2),.053,n=9)
  egg(B,pine,.162+.033*i,-.306,2.825+.041*i,.066,.031,.111,8)
 thread(B,oak,[(.31,0,1.53),(.823,0,1.79),(1.18,-.12,1.675)],.045)
 bar(B,oak,(.913,-.034,1.746),(1.131,-.048,1.904),.035,.012)
 emit(B,(3.7,-3,0))
 B=Batch('Salut')
 thread(B,oak,[(0,0,0),(-.39,0,.23),(-.552,0,.649)],.043)
 bar(B,oak,(-.419,0,.317),(-.621,.03,.433),.032,.021)
 egg(B,ruby,-.571,0,.737,.142,.102,.198,18)
 egg(B,red,-.455,-.006,.679,.088,.081,.109)
 lathe(B,snow,(-.514,0,.544),[(0,.153),(.081,.158)],16,(-.39,0,1))
 emit(B,(3.22,-3,1.54))
friend()
