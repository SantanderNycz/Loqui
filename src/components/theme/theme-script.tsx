// Applies the persisted theme before first paint to avoid a flash.
// Dark is the default when nothing is stored.
export function ThemeScript() {
  const code = `(function(){try{var t=localStorage.getItem('loqui-theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
