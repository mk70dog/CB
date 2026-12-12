import asyncio,sys,re
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for n in sys.argv[1:]:
      head=open(n+'.svg').read(400);w=int(float(re.search(r'width="([\d.]+)"',head).group(1)));h=int(float(re.search(r'height="([\d.]+)"',head).group(1)))
      pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2)
      await pg.goto('file://'+__import__('os').path.abspath(n+'.svg'));await pg.screenshot(path=n+'.png');await pg.close()
    await b.close()
asyncio.run(main())
