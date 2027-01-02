import { test, expect } from '@playwright/test';

// Practice WebRTC test. Nova doesn't use WebRTC yet.
// Two connections in one page call each other: A sends a beep, B receives it.
test.use({ permissions: ['microphone'] });

test('WebRTC call connects and audio arrives', async ({ page }) => {
  await page.goto('/');

  const stats = await page.evaluate(async () => {
    const a = new RTCPeerConnection();
    const b = new RTCPeerConnection();
    // ICE: each side tells the other which routes it found
    a.onicecandidate = (e) => e.candidate && b.addIceCandidate(e.candidate);
    b.onicecandidate = (e) => e.candidate && a.addIceCandidate(e.candidate);

    const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    mic.getTracks().forEach((t) => a.addTrack(t, mic));

    // SDP: A makes an offer, B sends back an answer
    await a.setLocalDescription(await a.createOffer());
    await b.setRemoteDescription(a.localDescription!);
    await b.setLocalDescription(await b.createAnswer());
    await a.setRemoteDescription(b.localDescription!);

    await new Promise((r) => setTimeout(r, 3000)); // let the call run

    let audio: any;
    (await b.getStats()).forEach((s) => { if (s.type === 'inbound-rtp' && s.kind === 'audio') audio = s; });
    const result = {
      state: b.connectionState,
      received: audio?.packetsReceived ?? 0,
      lost: audio?.packetsLost ?? 0,
      jitterMs: (audio?.jitter ?? 0) * 1000,
    };
    a.close(); b.close();
    mic.getTracks().forEach((t) => t.stop());
    return result;
  });

  console.log(stats);
  expect(stats.state).toBe('connected');
  expect(stats.received).toBeGreaterThan(50);
  expect(stats.lost / (stats.received + stats.lost)).toBeLessThan(0.01); // under 1% lost
  expect(stats.jitterMs).toBeLessThan(30);
});
