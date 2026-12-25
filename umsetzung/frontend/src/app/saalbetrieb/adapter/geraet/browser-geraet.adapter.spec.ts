import { KameraStoerung } from '../../application/geraet.port';
import { BrowserGeraetAdapter } from './browser-geraet.adapter';

describe('BrowserGeraetAdapter', () => {
  const getUserMedia = vi.fn<MediaDevices['getUserMedia']>();

  beforeEach(() => {
    getUserMedia.mockReset();
    vi.stubGlobal(
      'AudioContext',
      class {
        resume = async (): Promise<void> => undefined;
      },
    );
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['NotAllowedError', 'KameraNichtErlaubt'],
    ['NotFoundError', 'KameraFehlt'],
    ['NotReadableError', 'KameraBelegt'],
  ])('%s wird zu %s', async (name, art) => {
    getUserMedia.mockRejectedValue(new DOMException('', name));
    await expect(new BrowserGeraetAdapter().kameraOeffnen()).rejects.toEqual(
      new KameraStoerung(art as KameraStoerung['art']),
    );
  });

  it('ohne sichere Verbindung bietet der Browser keine Kamera an', async () => {
    vi.stubGlobal('navigator', {});
    await expect(new BrowserGeraetAdapter().kameraOeffnen()).rejects.toMatchObject({
      art: 'KameraNichtErlaubt',
    });
  });

  it('nimmt die Kamera auf der Rückseite und schaltet sie ganz aus', async () => {
    const spur = { stop: vi.fn(), getCapabilities: () => ({ torch: true }) };
    getUserMedia.mockResolvedValue({
      getVideoTracks: () => [spur],
      getTracks: () => [spur],
    } as unknown as MediaStream);
    const kamera = await new BrowserGeraetAdapter().kameraOeffnen();
    expect(getUserMedia.mock.lastCall?.[0]).toMatchObject({
      audio: false,
      video: { facingMode: { ideal: 'environment' } },
    });
    expect(kamera.hatLicht).toBe(true);
    kamera.schliessen();
    expect(spur.stop).toHaveBeenCalledOnce();
  });
});
