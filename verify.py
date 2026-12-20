"""Integrity checks for the supplied Android test build."""
from pathlib import Path
from zipfile import ZipFile
from struct import unpack_from as unpack, pack
from hashlib import sha256, sha1
from zlib import adler32
from cryptography import x509
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import padding
import sys
apk=Path('XLab-Chemical-Chaos-2.2.apk')
dist=Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
data=apk.read_bytes()
def u(b,o=0): return unpack('<I',b,o)[0]
def q(b,o=0): return unpack('<Q',b,o)[0]
def le(n):return pack('<I',n)
def records(b):
    pos=0
    while pos<len(b):
        n=u(b,pos);pos+=4
        assert pos+n<=len(b)
        yield b[pos:pos+n]
        pos+=n
    assert pos==len(b)
eocd=data.rindex(b'PK\x05\x06')
cd=u(data,eocd+16)
assert data[cd-16:cd]==b'APK Sig Block 42'
base=cd-8-q(data,cd-24)
assert q(data,base)==q(data,cd-24)
assert q(data,base+8)==cd-24-base-16
assert u(data,base+16)==0x7109871a
[signers]=records(data[base+20:cd-24])
[signer]=records(signers)
signed,signatures,pub=records(signer)
[sig]=records(signatures)
digests,certs,attrs=records(signed)
[digest]=records(digests)
assert u(digest)==u(sig)==0x0103
[val]=records(sig[4:]);[content_hash]=records(digest[4:])
[cert]=records(certs)
key=x509.load_der_x509_certificate(cert).public_key()
assert key.public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)==pub
key.verify(val,signed,padding.PKCS1v15(),hashes.SHA256())
chunks=[]
for section in (data[:base],data[cd:eocd],data[eocd:eocd+16]+le(base)+data[eocd+20:]):
    for i in range(0,len(section),2**20):
        piece=section[i:i+2**20]
        chunks.append(sha256(bytes([165])+le(len(piece))+piece).digest())
assert sha256(bytes([90])+le(len(chunks))+b''.join(chunks)).digest()==content_hash
print('APK v2 signature and content hashes verified')
with ZipFile(apk) as z:
    assert z.testzip() is None
    for f in z.infolist():
        pos=f.header_offset
        assert (pos+30+sum(unpack('<HH',data,pos+26)))%4==0
    for f in dist.iterdir():
        if f.is_file():assert z.read('assets/'+f.name)==f.read_bytes()
    print('All game assets identical, archive aligned')
    d=z.read('classes.dex')
assert d[:8]==b'dex\n035\0' and u(d,8)==adler32(d[12:]) and d[12:32]==sha1(d[32:]).digest()
assert u(d,32)==len(d) and u(d,104)+u(d,108)==len(d)
def table(offset,fmt):
    import struct
    return [unpack(fmt,d,u(d,offset+4)+i*struct.calcsize(fmt)) for i in range(u(d,offset))]
strings=[d[o+1:d.index(0,o+1)].decode() for (o,) in table(56,'<I')]
assert strings==sorted(set(strings))
types=[strings[i] for i, in table(64,'<I')]
assert types==sorted(set(types))
def params(o):return unpack('<'+'H'*u(d,o),d,o+4) if o else ()
pr=[(r,params(o)) for s,r,o in table(72,'<III')]
assert pr==sorted(set(pr))
methods=[(c,n,p) for c,p,n in table(88,'<HHI')]
assert methods==sorted(set(methods))
[c]=table(96,'<8I')
assert types[c[0]]=='Lcom/renasboy/xlab/chaos/pip/MainActivity;' and types[c[2]]=='Landroid/app/Activity;'
pos=c[6]
def take():
    global pos
    n=shift=0
    while True:
        t=d[pos];pos+=1;n|=(t&127)<<shift;shift+=7
        if t<128:return n
assert [take() for _ in range(4)]==[0,0,1,1]
calls=[]
for expected in ['<init>','onCreate']:
    m,access,code=take(),take(),take()
    assert methods[m][0]==c[0] and strings[methods[m][1]]==expected
    regs,ins,outs,tries,debug,sz=unpack('<HHHHII',d,code)
    w=unpack('<'+'H'*sz,d,code+16)
    i=0
    while i<sz:
        op=w[i]&255
        if op in [0x6e,0x6f,0x70]:
            cl,name,p=methods[w[i+1]]
            args=w[i]>>12
            assert args==len(pr[p][1])+1 and args<=outs
            assert all((w[i+2]>>(4*k)&15)<regs for k in range(args))
            calls.append(strings[name])
            i+=3
        elif op in [0x22,0x1a]:i+=2
        else:assert op in [0x0c,0x12,0x0e];i+=1
    assert w[-1]==14 and i==sz
assert calls==['<init>','onCreate','<init>','getSettings','setJavaScriptEnabled','setDomStorageEnabled','setAllowFileAccess','setAllowContentAccess','setContentView','loadUrl']
print('DEX checksums, ordered tables, entry points and call sequence verified')
