def loco():
 B=Batch('Express')
 lathe(B,0x2a2324,(.181,0,1.23),[(-1.47,.534),(-.927,.57),(.939,.557),(1.5,.55),(1.61,.48),(1.65,.324)],28,(1,0,0))
 for i in range(6):
  x=-.899+i*.499
  lathe(B,gold,(x,0,1.23),[(0,.574),(.053,.574)],22,(1,0,0))
 for s in (-1,1):
  bar(B,gold,(-1.25,.565*s,1.382),(1.576,.565*s,1.382),.024)
  bar(B,iron,(-1.25,.581*s,1.03),(1.636,.581*s,1.03),.049)
 for x in (-.52,.442):
  lathe(B,gold,(x,0,1.686),[(0,.235),(.059,.23),(.239,.2),(.32,.135),(.346,.037)],16)
 lathe(B,iron,(1.235,0,1.652),[(0,.23),(.063,.229),(.265,.132),(.567,.202),(.805,.347),(.93,.293)],22)
 lathe(B,gold,(1.235,0,2.489),[(0,.359),(.053,.354)],20)
 lathe(B,gold,(1.75,0,1.697),[(0,.176),(.182,.184)],18,(1,0,0))
 egg(B,glow,1.953,0,1.697,.062,.142,.143)
 sparkle(B,2.02,0,1.697,3.36)
 for j in range(7):bar(B,red,(1.734,-.641+.212*j,.884),(2.18,-.697+.231*j,.262),.042)
 for i in range(3):
  x=-4.169*i
  box(B,iron,x,0,.602,4.11,1.44,.254)
  box(B,red,x,0,.756,4.06,1.552,.126)
  center=x if i else -1.494
  w=3.902 if i else 1.101
  box(B,ruby,center,0,1.58,w,1.41,1.694)
  for y in (-.747,.747):
   box(B,gold,center,y,1.356,w,.034,.036)
   box(B,gold,center,y,.946,w,.034,.042)
   for j in range(5 if i else 1):
    X=center+(j-2)*.724 if i else center
    box(B,iron,X,y,1.92,.612,.088,.895)
    box(B,glow,X,y*1.08,1.92,.526,.055,.781)
    box(B,oak,X,y*1.14,1.993,.044,.055,.788)
    box(B,oak,X,y*1.14,2.123,.544,.055,.049)
    sparkle(B,X,y*1.17,1.915,.95,1)
  for k in range(11):
   a=(k-5)*.106
   z=1.003+1.653*cos(a)
   box(B,iron,center,1.69*sin(a),z,w+.222,.198,.164)
   box(B,snow,center,1.69*sin(a),z+.092,w+.246,.189,.091)
  for j in range(3):
   X=x+j*1.077-1.15
   for s in (-1,1):
    hoop(B,iron,X,s*.732,.488,.414,.069,n=18)
    hoop(B,red,X,s*.79,.488,.354,.043,n=16)
    for a in range(6):
     dx=.349*cos(a*pi/6);dz=.349*sin(a*pi/6)
     bar(B,red,(X-dx,s*.774,.488-dz),(X+dx,s*.774,.488+dz),.028,n=4)
    egg(B,gold,X,s*.831,.488,.124,.085,.122,10)
  for s in (-1,1):bar(B,0xaaa7a6,(x-1.15,.903*s,.522),(x+1,.903*s,.522),.051)
 emit(B,(-1.6,-6,.14))
 B=Batch('Voie')
 for j in range(-25,26):box(B,oak,j*.596,0,.031,.223,1.91,.099)
 for y in (-.738,.738):
  box(B,iron,0,y,.096,31,.096,.167)
  box(B,0x909998,0,y,.176,31,.142,.054)
 emit(B,(0,-6,0))
loco()
def finishings():
 B=Batch('Broderie')
 for side in (-1,1):
  for q in range(5):
   x=side*(.443+q*.269)
   for z in (.263,1.784):
    a=[(x+.109*cos(j*tau/8),-1.515,z+.062*sin(j*tau/8)) for j in range(9)]
    thread(B,gold,a,.007,4)
  for q in range(7):
   a=q*.69+.23
   x=side*(.305+.236*q)
   bar(B,gilt,(x,-1.518,.163),(x,-1.518,1.857),.0045,n=4)
 emit(B,(-4,0,0))
 B=Batch('Houx')
 for s in (-1,1):
  for j in range(3):
   a=.311+j*.47
   x=s*(.345+.51*cos(a));y=-.377-.763*sin(a)
   bar(B,pine,(0,-.237,2.612),(x,y,2.545),.029)
   for n in range(13):
    f=n/13
    for k in (-1,1):
     bar(B,0x225849,(f*x,-.237+f*(y+.237),2.578),(f*x+x*.133+s*k*.126,-.237+f*(y+.237)-.163,2.591+U(0,.101)),.014,.004,4)
 for j in range(9):
  egg(B,ruby if j%2==1 else red,.337*cos(j*2.42),-.526-.165*sin(j*2.42),2.663+U(-.03,.112),.113,n=11)
 hoop(B,gilt,0,-.306,2.712,.24,.028)
 emit(B,(-4,0,0))
finishings()
