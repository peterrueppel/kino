import { GemerkteAuftragsnummerSessionStorageAdapter } from './gemerkte-auftragsnummer.session-storage-adapter';

describe('GemerkteAuftragsnummerSessionStorageAdapter', () => {
  const adapter = new GemerkteAuftragsnummerSessionStorageAdapter();

  beforeEach(() => sessionStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('merkt und vergisst die Auftragsnummer', () => {
    expect(adapter.lesen()).toBeUndefined();
    adapter.merken('a-1');
    expect(new GemerkteAuftragsnummerSessionStorageAdapter().lesen()).toBe('a-1');
    adapter.vergessen();
    expect(adapter.lesen()).toBeUndefined();
  });

  it('geht auch ohne Speicher', () => {
    const gesperrt = () => {
      throw new DOMException('gesperrt', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(gesperrt);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(gesperrt);
    adapter.merken('a-1');
    expect(adapter.lesen()).toBeUndefined();
  });
});
