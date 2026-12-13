import sys
src = open(sys.argv[1], encoding="utf-8").read()
def rep(a, b):
    global src
    assert src.count(a) == 1, a
    src = src.replace(a, b)
# 8) Ao vivo: 5 canais por vez (antes 3), com linhas, logos e textos menores
rep('var gl = 3,', 'var gl = 5,')
rep('.tv-canal{display:flex;align-items:center;height:172px;margin-bottom:4px;', '.tv-canal{display:flex;align-items:center;height:108px;margin-bottom:4px;')
rep('.tv-canal .l{width:116px;height:112px;margin:0 28px 0 20px;', '.tv-canal .l{width:88px;height:80px;margin:0 22px 0 16px;')
rep('.tv-canal .l img{max-width:100px;max-height:96px}', '.tv-canal .l img{max-width:76px;max-height:68px}')
rep('.tv-canal .n{width:80px;text-align:right;font-size:34px;', '.tv-canal .n{width:72px;text-align:right;font-size:30px;')
rep('.tv-canal b{display:block;font-size:38px;', '.tv-canal b{display:block;font-size:31px;line-height:1.15;')
rep('.tv-canal em{display:block;font-style:normal;font-size:30px;', '.tv-canal em{display:block;font-style:normal;font-size:24px;line-height:1.2;')
rep('.tv-canal i{display:block;font-style:normal;font-size:22px;', '.tv-canal i{display:block;font-style:normal;font-size:17px;line-height:1.2;')
rep('.tv-canal u{display:block;height:6px;margin-top:8px;', '.tv-canal u{display:block;height:5px;margin-top:5px;')
open(sys.argv[2], "w", encoding="utf-8").write(src); print("ok")
