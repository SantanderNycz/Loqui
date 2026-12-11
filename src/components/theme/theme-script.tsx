// Applies the persisted theme before first paint to avoid a flash.
// Dark is the default when nothing is stored.
export function ThemeScript() {
  const code = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('loqui-theme');if(t==='light'){d.classList.remove('dark')}else{d.classList.add('dark')}}catch(e){d.classList.add('dark')}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
