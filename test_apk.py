"""Small single-activity offline test packager. For a release, build the Gradle project."""
from pathlib import Path
from struct import pack,unpack_from
from hashlib import sha1,sha256
import zlib,io,zipfile,datetime
from cryptography import x509
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import padding,rsa
from cryptography.x509.oid import NameOID
root=Path('dist')
package='com.renasboy.xlab.adventure'
activity=package+'.MainActivity'
def I(*v):return pack('<'+'I'*len(v),*v)
def H(*v):return pack('<'+'H'*len(v),*v)
def Q(v):return pack('<Q',v)
def pad(s):return s+b'\0'*(-len(s)%4)
def leb(v):return bytes([v]) if v<128 else bytes([128|v&127])+leb(v>>7)
def lp(b):return I(len(b))+b
def chunk(kind,head,data):
    return H(kind,8+len(head))+I(8+len(head)+len(data))+head+data
def strings(items):
    data=b'';offsets=b''
    for s in items:
        offsets+=I(len(data));data+=H(len(s))+s.encode('utf-16le')+H(0)
    return chunk(1,I(len(items),0,0,28+len(offsets),0),offsets+pad(data))
NO=0xffffffff
def manifest():
    attrs={'theme':0x01010000,'label':0x01010001,'icon':0x01010002,'name':0x01010003,
        'exported':0x01010010,'configChanges':0x0101001f,'minSdkVersion':0x0101020c,
        'versionCode':0x0101021b,'versionName':0x0101021c,'targetSdkVersion':0x01010270,
        'allowBackup':0x01010280,'hardwareAccelerated':0x010102d3}
    pool=list(attrs)
    def ix(s):
        if s not in pool:pool.append(s)
        return pool.index(s)
    ns=ix('http://schemas.android.com/apk/res/android')
    def node(code,data):return chunk(code,I(1,NO),data)
    def tag(t,att=None,children=b''):
        al=[]
        for key,val in sorted((att or {}).items(),key=lambda kv:attrs.get(kv[0],NO)):
            ty,num=(3,ix(val)) if isinstance(val,str) else val
            al.append(I(ns if key in attrs else NO,ix(key),num if ty==3 else NO)+H(8)+bytes([0,ty])+I(num))
        name=I(NO,ix(t))
        return node(0x102,name+H(20,20,len(al),0,0,0)+b''.join(al))+children+node(0x103,name)
    intent=tag('intent-filter',{},tag('action',{'name':'android.intent.action.MAIN'})+tag('category',{'name':'android.intent.category.LAUNCHER'}))
    act=tag('activity',dict(name=activity,exported=(18,NO),configChanges=(17,0xca0)),intent)
    app=tag('application',dict(theme=(1,0x01030007),label='X-Lab Adventure',icon=(1,0x7f010000),allowBackup=(18,0),hardwareAccelerated=(18,NO)),act)
    sdk=tag('uses-sdk',dict(minSdkVersion=(16,26),targetSdkVersion=(16,34)))
    doc=tag('manifest',dict(package=package,versionCode=(16,4),versionName='2.3'),sdk+tag('uses-permission',dict(name='android.permission.VIBRATE'))+app)
    start=I(ix('android'),ns)
    return chunk(3,b'',strings(pool)+chunk(0x180,b'',I(*attrs.values()))+node(0x100,start)+doc+node(0x101,start))
def resources():
    types=strings(['drawable']); keys=strings(['icon'])
    header=I(127)+package.encode('utf-16le').ljust(256,b'\0')+I(288,1,288+len(types),1,0)
    spec=chunk(0x202,I(1,1),I(0))
    config=I(64)+bytes(10)+H(65535)+bytes(48)
    entry=H(8,0)+I(0)+H(8,0x300)+I(0)
    table=chunk(0x201,I(1,1,24+len(config))+config,I(0)+entry)
    return chunk(2,I(1),strings(['res/drawable-nodpi/icon.png'])+chunk(0x200,header,types+keys+spec+table))
def dex():
    a='Landroid/app/Activity;';m='L'+activity.replace('.','/')+';'
    w='Landroid/webkit/WebView;';s='Landroid/webkit/WebSettings;'
    url='file:///android_asset/index.html'
    ms=[]
    def method(cls,name,ret='V',*args):
        t=(cls,name,(ret,args));ms.append(t);return t
    ctor=method(m,'<init>');base=method(a,'<init>')
    create=method(m,'onCreate','V','Landroid/os/Bundle;')
    sup=method(a,'onCreate','V','Landroid/os/Bundle;')
    new=method(w,'<init>','V','Landroid/content/Context;')
    get=method(w,'getSettings',s)
    js,dom,files,content=[method(s,'set'+n,'V','Z') for n in ('JavaScriptEnabled','DomStorageEnabled','AllowFileAccess','AllowContentAccess')]
    view=method(a,'setContentView','V','Landroid/view/View;')
    load=method(w,'loadUrl','V','Ljava/lang/String;')
    ms.sort();protos=sorted({i[2] for i in ms})
    def short(p):return ''.join(t[0] for t in (p[0],)+p[1])
    types=sorted({t for c,n,(r,ar) in ms for t in (c,r)+ar})
    pool=sorted(set(types+[n for _,n,_ in ms]+[url]+[short(p) for p in protos]))
    si,ti,mi=pool.index,types.index,ms.index
    so=112;to=so+4*len(pool);po=to+4*len(types);mo=po+12*len(protos)
    co=mo+8*len(ms);data=co+32
    sections=[(0,1,0),(1,len(pool),so),(2,len(types),to),(3,len(protos),po),(5,len(ms),mo),(6,1,co)]
    b=b'';sids=b''
    sections.append((0x2002,len(pool),data))
    for st in pool:
        sids+=I(data+len(b));b+=leb(len(st))+st.encode()+b'\0'
    b=pad(b);args=sorted(set(ar for r,ar in protos if ar));ao={():0}
    sections.append((0x1001,len(args),data+len(b)))
    for ar in args:
        ao[ar]=data+len(b);b+=pad(I(len(ar))+H(*map(ti,ar)))
    def invoke(op,ref,*regs):
        return H(op+len(regs)*4096,mi(ref),sum(reg<<(4*i) for i,reg in enumerate(regs)))
    def code(regs,ins,outs,words):
        return H(regs,ins,outs,0)+I(0,len(words)//2)+words
    offs1=data+len(b);sections.append((0x2001,2,offs1))
    b+=pad(code(1,1,1,invoke(0x70,base,0)+H(0x0e)))
    offs2=data+len(b)
    # v0 WebView, v1 settings, v2 boolean/String, v3 this, v4 state
    words=invoke(0x6f,sup,3,4)+H(0x0022,ti(w))+invoke(0x70,new,0,3)+invoke(0x6e,get,0)+H(0x010c,0x1212)
    words+=invoke(0x6e,js,1,2)+invoke(0x6e,dom,1,2)+H(0x0212)
    words+=invoke(0x6e,files,1,2)+invoke(0x6e,content,1,2)
    words+=invoke(0x6e,view,3,0)+H(0x021a,si(url))+invoke(0x6e,load,0,2)+H(0x000e)
    b+=code(5,2,2,words)
    classoff=data+len(b);sections.append((0x2000,1,classoff))
    b+=b''.join(map(leb,[0,0,1,1,mi(ctor),0x10001,offs1,mi(create),4,offs2]))
    b=pad(b);mapoff=data+len(b);sections.append((0x1000,1,mapoff))
    b+=I(len(sections))+b''.join(H(k,0)+I(count,off) for k,count,off in sections)
    ids=sids+I(*map(si,types))+b''.join(I(si(short(p)),ti(p[0]),ao[p[1]]) for p in protos)
    ids+=b''.join(H(ti(c),protos.index(p))+I(si(n)) for c,n,p in ms)
    ids+=I(ti(m),17,ti(a),0,NO,0,classoff,0)
    assert len(ids)==data-112
    tail=I(data+len(b),112,0x12345678,0,0,mapoff,len(pool),so,len(types),to,len(protos),po,0,0,len(ms),mo,1,co,len(b),data)+ids+b
    body=sha1(tail).digest()+tail
    return b'dex\n035\0'+I(zlib.adler32(body))+body
def unsigned():
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,'w') as z:
        def add(name,data):
            info=zipfile.ZipInfo(name)
            n=-(buf.tell()+30+len(name))%4
            if n:info.extra=H(0xcafe,n)+bytes(n)
            z.writestr(info,data)
        add('AndroidManifest.xml',manifest())
        add('resources.arsc',resources())
        add('res/drawable-nodpi/icon.png',(root/'icon.png').read_bytes())
        add('classes.dex',dex())
        for f in sorted(root.iterdir()):
            if f.is_file():add('assets/'+f.name,f.read_bytes())
    return buf.getvalue()
def sign(blob):
    # Standard APK Signature Scheme v2, one ephemeral test signer, API 26+.
    key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
    name=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'X-Lab Adventure Test')])
    now=datetime.datetime.now(datetime.timezone.utc)
    cert=(x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
        .serial_number(x509.random_serial_number()).not_valid_before(now-datetime.timedelta(days=365))
        .not_valid_after(now+datetime.timedelta(days=3650)).sign(key,hashes.SHA256()))
    der=serialization.Encoding.DER
    public=key.public_key().public_bytes(der,serialization.PublicFormat.SubjectPublicKeyInfo)
    offset=unpack_from('<I',blob,len(blob)-6)[0]
    sections=blob[:offset],blob[offset:-22],blob[-22:]
    pieces=[part[n:n+1048576] for part in sections for n in range(0,len(part),1048576)]
    cs=b''.join(sha256(b'\xa5'+lp(z)).digest() for z in pieces)
    digest=sha256(b'\x5a'+I(len(pieces))+cs).digest()
    alg=I(0x103)
    payload=lp(lp(alg+lp(digest)))+lp(lp(cert.public_bytes(der)))+lp(b'')
    sig=key.sign(payload,padding.PKCS1v15(),hashes.SHA256())
    signer=lp(payload)+lp(lp(alg+lp(sig)))+lp(public)
    part=I(0x7109871a)+lp(lp(signer))
    pair=Q(len(part))+part
    size=Q(len(pair)+24)
    block=size+pair+size+b'APK Sig Block 42'
    return sections[0]+block+sections[1]+sections[2][:16]+I(offset+len(block))+H(0)
if __name__=='__main__':
    Path('XLab-Adventure-2.3.apk').write_bytes(sign(unsigned()))
