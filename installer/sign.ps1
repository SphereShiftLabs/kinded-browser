function Get-KindedSigner([string]$Thumbprint) {
  if ($Thumbprint -notmatch '^[a-f0-9]{40}$') { throw 'Specify the Windows code-signing certificate thumbprint' }
  $cert = Get-ChildItem Cert:\CurrentUser\My, Cert:\LocalMachine\My -CodeSigningCert | Where-Object { $_.Thumbprint -eq $Thumbprint -and $_.HasPrivateKey -and $_.NotAfter -gt (Get-Date) } | Select-Object -First 1
  if (!$cert -or !$cert.Verify()) { throw 'A trusted, current Windows code-signing certificate is required' }
  return $cert
}
function Set-KindedSignature([string]$Path,$Cert,[string]$Timestamp) {
  if (!$Timestamp) { throw 'Timestamp server required' }
  $sig=Set-AuthenticodeSignature -LiteralPath $Path -Certificate $Cert -TimestampServer $Timestamp -HashAlgorithm SHA256
  if ($sig.Status -ne 'Valid' -or !$sig.TimeStamperCertificate -or $sig.SignerCertificate.Thumbprint -ne $Cert.Thumbprint) { throw "Signing or timestamp check failed for $Path" }
}
function ConvertTo-KindedBase64([byte[]]$Bytes) { [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+','-').Replace('/','_') }
