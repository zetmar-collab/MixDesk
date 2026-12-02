function engineTarget(platform = process.platform, arch = process.arch) {
  if (platform === 'win32' && arch === 'x64') return { executable: 'yt-dlp.exe', asset: 'yt-dlp.exe', bundle: 'yt-dlp.exe' };
  if (platform === 'linux' && ['x64', 'arm64'].includes(arch)) return {
    executable: 'yt-dlp', asset: arch === 'arm64' ? 'yt-dlp_linux_aarch64' : 'yt-dlp_linux', bundle: `linux-${arch}/yt-dlp`
  };
  throw new Error('UNSUPPORTED_PLATFORM');
}
function secureStorageAvailable(storage, platform = process.platform) {
  return storage.isEncryptionAvailable() && (platform !== 'linux' ||
    !['basic_text', 'unknown'].includes(storage.getSelectedStorageBackend?.() || 'unknown'));
}
module.exports = { engineTarget, secureStorageAvailable };
