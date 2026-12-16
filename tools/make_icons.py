import struct, zlib, os
def png(path, s):
    rows = b''
    for y in range(s):
        row = b'\x00'
        for x in range(s):
            inside = s*.18 < x < s*.82 and s*.18 < y < s*.82
            dot = (x-s*.5)**2 + (y-s*.44)**2 < (s*.12)**2
            bar = s*.30 < x < s*.70 and s*.62 < y < s*.72
            rgb = (15,118,110) if (dot or bar) else ((255,255,255) if inside else (15,118,110))
            row += bytes(rgb)
        rows += row
    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t+d) & 0xffffffff)
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', s, s, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(rows)) + chunk(b'IEND', b'')
    open(path, 'wb').write(data)
os.makedirs('icons', exist_ok=True)
png('icons/icon-192.png', 192); png('icons/icon-512.png', 512)
print('icons generated')
