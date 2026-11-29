import math, time, os, sys, random, itertools
from shutil import get_terminal_size

os.system('cls' if os.name == 'nt' else 'clear')

W, H = get_terminal_size()
CX, CY = W // 2, H // 2 - 6

COMPONENTS = ['[*]','<3>','(o)','[+]','{!}','(@)','[~]','(*)','<o>','{+}']
COLORS = [
    '\033[91m', '\033[93m', '\033[95m', '\033[96m',
    '\033[31m', '\033[35m', '\033[33m', '\033[97m',
]
RESET = '\033[0m'
BOLD  = '\033[1m'

MSG = "WILL U HAVE LUNCH WITH ME HANUNI ?"

def heart_point(t, scale=1.0):
    x = 16 * math.sin(t)**3
    y = -(13*math.cos(t) - 5*math.cos(2*t) - 2*math.cos(3*t) - math.cos(4*t))
    return (x * scale, y * scale)

def build_heart(scale=1.1):
    pts = set()
    steps = 800
    for i in range(steps):
        t = (i / steps) * 2 * math.pi
        x, y = heart_point(t, scale)
        cx = int(round(CX + x * 1.9))
        cy = int(round(CY + y * 0.95))
        if 0 < cx < W-1 and 0 < cy < H-2:
            pts.add((cx, cy))
    return pts

def build_text_grid(msg, row):
    pts = {}
    # simple pixel font via braille-like mapping
    padding = 3
    col = (W - len(msg)*2) // 2
    for i, ch in enumerate(msg):
        x = col + i * 2
        pts[(x, row)] = ch
    return pts

def make_frame(heart_pts, comp_cycle, color_map, beat, frame):
    grid = {}

    # heart components
    for (x,y) in heart_pts:
        comp = COMPONENTS[(x * 7 + y * 13 + frame // 4) % len(COMPONENTS)]
        color = COLORS[(x + y + frame // 6) % len(COLORS)]
        scale_pulse = 1.0 + 0.06 * math.sin(frame * 0.15)
        grid[(x, y)] = (color, comp)

    # message row
    msg_y = CY + int(14 * 0.95) + 3
    start_x = (W - len(MSG)) // 2
    for i, ch in enumerate(MSG):
        x = start_x + i
        color = COLORS[(i + frame // 3) % len(COLORS)]
        grid[(x, msg_y)] = (color, ch)

    return grid

def render(grid, prev_grid):
    out = []
    for (x, y), (color, ch) in grid.items():
        prev = prev_grid.get((x, y))
        if prev != (color, ch):
            out.append(f'\033[{y};{x}H{color}{BOLD}{ch}{RESET}')
    # clear old positions no longer in new grid
    for (x, y) in prev_grid:
        if (x, y) not in grid:
            out.append(f'\033[{y};{x}H ')
    sys.stdout.write(''.join(out))
    sys.stdout.flush()

def main():
    sys.stdout.write('\033[?25l')  # hide cursor
    sys.stdout.write('\033[2J')    # clear screen
    heart_pts = build_heart(scale=1.1)
    comp_cycle = itertools.cycle(COMPONENTS)
    color_map  = {}
    prev_grid  = {}

    # title
    title = "  ~ A Message From The Heart ~  "
    tx = (W - len(title)) // 2
    sys.stdout.write(f'\033[2;{tx}H\033[95m{BOLD}{title}{RESET}')

    try:
        for frame in range(10000):
            beat = int(4 * abs(math.sin(frame * 0.08)))
            grid = make_frame(heart_pts, comp_cycle, color_map, beat, frame)
            render(grid, prev_grid)
            prev_grid = grid
            time.sleep(0.055)
    except KeyboardInterrupt:
        pass
    finally:
        sys.stdout.write('\033[?25h')  # restore cursor
        sys.stdout.write('\033[2J\033[H')
        print("Goodbye! 💕")

if __name__ == '__main__':
    main()