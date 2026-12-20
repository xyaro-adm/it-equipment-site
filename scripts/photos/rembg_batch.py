"""Вырезает товар из фото с небелым фоном (модель isnet-general-use из rembg).

Использование: python rembg_batch.py <папка с PNG> <папка для результата>
Ставится так: pip install "rembg[cpu]"; модель (~170 МБ) скачается при первом запуске.
"""
import os
import sys

from PIL import Image
from rembg import new_session, remove

src, dst = sys.argv[1], sys.argv[2]
session = new_session("isnet-general-use")
for name in sorted(os.listdir(src)):
    image = Image.open(os.path.join(src, name)).convert("RGBA")
    cut = remove(image, session=session, post_process_mask=True)
    cut.save(os.path.join(dst, os.path.splitext(name)[0] + ".png"))
    print("  фон удалён:", name, flush=True)
