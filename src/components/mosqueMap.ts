/**
 * Dependency-free raster map for the mosque finder.
 *
 * MapLibre needs WebGL, which silently produces a blank canvas in embedded previews and
 * older devices. Plain OpenStreetMap raster tiles render everywhere, so the mosque page
 * always shows a real map. Pan/zoom maths is standard Web Mercator.
 */

export interface MosqueMapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
}

export interface MosqueMap {
  setPoints(points: MosqueMapPoint[]): void;
  setSelected(id: string | null): void;
  flyTo(lat: number, lng: number, zoom?: number): void;
  getCenter(): [number, number];
  destroy(): void;
}

const TILE_SIZE = 256;
const MIN_ZOOM = 4;
const MAX_ZOOM = 18;

const worldSize = (zoom: number) => TILE_SIZE * 2 ** zoom;

function project(lat: number, lng: number, zoom: number): [number, number] {
  const size = worldSize(zoom);
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const x = ((lng + 180) / 360) * size;
  const sin = Math.sin((clampedLat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size;
  return [x, y];
}

function unproject(x: number, y: number, zoom: number): [number, number] {
  const size = worldSize(zoom);
  const lng = (x / size) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / size;
  const lat = (180 / Math.PI) * Math.atan(Math.sinh(n));
  return [lng, lat];
}

export function createMosqueMap(
  container: HTMLElement,
  options: { center: [number, number]; zoom?: number; onSelect?: (id: string) => void; onMoved?: () => void }
): MosqueMap {
  const [startLng, startLat] = options.center;
  let centerLat = startLat;
  let centerLng = startLng;
  let zoom = options.zoom ?? 13;
  let points: MosqueMapPoint[] = [];
  let selectedId: string | null = null;
  let frame = 0;
  let destroyed = false;

  container.innerHTML = `
    <div class="np-tilemap__tiles"></div>
    <div class="np-tilemap__pins"></div>
    <div class="np-tilemap__zoom">
      <button type="button" data-map-zoom="in" aria-label="Zoom in">+</button>
      <button type="button" data-map-zoom="out" aria-label="Zoom out">−</button>
    </div>
    <a class="np-tilemap__attr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>
  `;
  const tilesEl = container.querySelector('.np-tilemap__tiles') as HTMLElement;
  const pinsEl = container.querySelector('.np-tilemap__pins') as HTMLElement;

  const render = () => {
    if (destroyed) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    const [centerX, centerY] = project(centerLat, centerLng, zoom);
    const originX = centerX - width / 2;
    const originY = centerY - height / 2;
    const tileZoom = Math.round(zoom);
    const maxTile = 2 ** tileZoom - 1;

    const firstX = Math.floor(originX / TILE_SIZE);
    const lastX = Math.floor((originX + width) / TILE_SIZE);
    const firstY = Math.max(0, Math.floor(originY / TILE_SIZE));
    const lastY = Math.min(maxTile, Math.floor((originY + height) / TILE_SIZE));

    const tileHtml: string[] = [];
    for (let x = firstX; x <= lastX; x += 1) {
      const wrappedX = ((x % (maxTile + 1)) + (maxTile + 1)) % (maxTile + 1);
      for (let y = firstY; y <= lastY; y += 1) {
        const left = Math.round(x * TILE_SIZE - originX);
        const top = Math.round(y * TILE_SIZE - originY);
        tileHtml.push(
          `<img src="https://tile.openstreetmap.org/${tileZoom}/${wrappedX}/${y}.png" alt="" width="${TILE_SIZE}" height="${TILE_SIZE}" loading="eager" decoding="async" style="left:${left}px;top:${top}px" />`
        );
      }
    }
    tilesEl.innerHTML = tileHtml.join('');

    const pinHtml: string[] = [];
    for (const point of points) {
      const [px, py] = project(point.lat, point.lng, zoom);
      const left = px - originX;
      const top = py - originY;
      if (left < -40 || top < -40 || left > width + 40 || top > height + 40) continue;
      pinHtml.push(
        `<button type="button" class="np-mosque-pin${point.id === selectedId ? ' np-mosque-pin--active' : ''}" data-map-pin="${point.id}" aria-label="${point.label.replace(/"/g, '&quot;')}" style="left:${Math.round(left)}px;top:${Math.round(top)}px"><span class="np-mosque-pin__dot"></span></button>`
      );
    }
    pinsEl.innerHTML = pinHtml.join('');
  };

  const scheduleRender = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      render();
    });
  };

  // --- drag to pan ---
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartCenter: [number, number] = [0, 0];

  const onPointerDown = (event: PointerEvent) => {
    if ((event.target as HTMLElement).closest('[data-map-zoom], [data-map-pin]')) return;
    dragging = true;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragStartCenter = project(centerLat, centerLng, zoom);
    container.setPointerCapture?.(event.pointerId);
    container.classList.add('np-tilemap--dragging');
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!dragging) return;
    const dx = event.clientX - dragStartX;
    const dy = event.clientY - dragStartY;
    const [lng, lat] = unproject(dragStartCenter[0] - dx, dragStartCenter[1] - dy, zoom);
    centerLng = lng;
    centerLat = Math.max(-85, Math.min(85, lat));
    scheduleRender();
  };

  const onPointerUp = () => {
    if (!dragging) return;
    dragging = false;
    container.classList.remove('np-tilemap--dragging');
    options.onMoved?.();
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    const next = zoom + (event.deltaY < 0 ? 1 : -1);
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, next));
    render();
  };

  const onClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const zoomBtn = target.closest('[data-map-zoom]') as HTMLElement | null;
    if (zoomBtn) {
      const dir = zoomBtn.dataset.mapZoom === 'in' ? 1 : -1;
      zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom + dir));
      render();
      return;
    }
    const pin = target.closest('[data-map-pin]') as HTMLElement | null;
    if (pin?.dataset.mapPin) {
      options.onSelect?.(pin.dataset.mapPin);
    }
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointercancel', onPointerUp);
  container.addEventListener('wheel', onWheel, { passive: false });
  container.addEventListener('click', onClick);

  const resizeObserver = new ResizeObserver(() => scheduleRender());
  resizeObserver.observe(container);
  render();

  return {
    setPoints(next) {
      points = next;
      scheduleRender();
    },
    setSelected(id) {
      selectedId = id;
      scheduleRender();
    },
    flyTo(lat, lng, nextZoom) {
      centerLat = lat;
      centerLng = lng;
      if (typeof nextZoom === 'number') zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
      render();
    },
    getCenter() {
      return [centerLng, centerLat];
    },
    destroy() {
      destroyed = true;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('click', onClick);
      container.innerHTML = '';
    },
  };
}
