import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

describe('GET /api/rooms minCapacity filter', () => {
  let server;
  before(async () => {
    server = await startServer();
  });
  after(async () => {
    await server.stop();
  });

  it('returns all rooms when minCapacity is omitted, empty, or whitespace', async () => {
    for (const query of ['', '?minCapacity=', '?minCapacity=%20%20%20']) {
      const res = await server.api(`/api/rooms${query}`);
      assert.equal(res.status, 200);
      assert.deepEqual(
        res.body.map((r) => r.name),
        ['Phòng Sen', 'Phòng Trúc', 'Phòng Mai'],
      );
    }
  });

  it('filters rooms by minimum capacity and handles boundary values', async () => {
    const r6 = await server.api('/api/rooms?minCapacity=6');
    assert.equal(r6.status, 200);
    assert.deepEqual(r6.body.map((r) => r.name), ['Phòng Sen', 'Phòng Trúc', 'Phòng Mai']);

    const r8 = await server.api('/api/rooms?minCapacity=8');
    assert.equal(r8.status, 200);
    assert.deepEqual(r8.body.map((r) => r.name), ['Phòng Trúc', 'Phòng Mai']);

    const r20 = await server.api('/api/rooms?minCapacity=20');
    assert.equal(r20.status, 200);
    assert.deepEqual(r20.body.map((r) => r.name), ['Phòng Mai']);

    const r21 = await server.api('/api/rooms?minCapacity=21');
    assert.equal(r21.status, 200);
    assert.deepEqual(r21.body, []);
  });

  it('combines date and minCapacity while preserving bookedSlots', async () => {
    const res = await server.api('/api/rooms?date=2027-03-15&minCapacity=8');
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 2);
    assert.equal(res.body[0].name, 'Phòng Trúc');
    assert.deepEqual(res.body[0].bookedSlots, [{startTime: '13:30', endTime: '14:30'}]);
    assert.equal(res.body[1].name, 'Phòng Mai');
    assert.deepEqual(res.body[1].bookedSlots, []);
  });

  it('rejects invalid minCapacity values with 400 and Vietnamese error message', async () => {
    const badValues = [
      '0',
      '-0',
      '-5',
      '1.5',
      '8.0',
      '8.',
      '.8',
      encodeURIComponent('+8'),
      '08',
      'abc',
      '8nguoi',
      '8,0',
      '1e1',
      '1e308',
      '0x8',
      '0o10',
      '0b1000',
      'NaN',
      'Infinity',
      '9007199254740993',
      encodeURIComponent('\u200b8'),
    ];
    for (const val of badValues) {
      const res = await server.api(`/api/rooms?minCapacity=${val}`);
      assert.equal(res.status, 400, `Expected 400 for minCapacity=${val}`);
      assert.equal(res.body.error, 'Số người dự họp phải là số nguyên dương (ví dụ: 8).');
    }
  });

  it('rejects duplicate minCapacity query parameters with 400', async () => {
    for (const query of ['?minCapacity=10&minCapacity=abc', '?minCapacity=&minCapacity=10', '?minCapacity=20&minCapacity=6']) {
      const res = await server.api(`/api/rooms${query}`);
      assert.equal(res.status, 400, `Expected 400 for ${query}`);
    }
  });
});
