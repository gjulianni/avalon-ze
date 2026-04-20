import avalonLogo from '../../assets/avalon.png'

export default function Footer() {
  return (
    <footer className="bg-avalon-dark border-t border-avalon-border pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-12">
          
          <div className="flex items-center gap-3 ">
             <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center overflow-hidden">
               <img src={avalonLogo} alt="Avalon" className="w-full h-full object-cover" />
            </div>
            <span className="font-display font-bold text-3xl ml-3 tracking-widest text-white">AVALON</span>
          </div>

          <div className="flex gap-8 text-sm font-medium text-zinc-500">
            <a href="https://discord.com/invite/jH6UCK2T?utm_source=Discord%20Widget&utm_medium=Connect" className="hover:text-white transition-colors">Discord</a>
            <a href="#" className="hover:text-white transition-colors">Server Rules</a>
            <a href="https://discord.com/invite/jH6UCK2T?utm_source=Discord%20Widget&utm_medium=Connect" className="hover:text-white transition-colors">Support</a>
            <a href="#" className="hover:text-white transition-colors">Donate</a>
          </div>
        </div>
        
        <div className="text-center md:text-left text-zinc-600 text-xs flex flex-col md:flex-row justify-between items-center">
          <p>&copy; {new Date().getFullYear()} Avalon Zombie Escape. All rights reserved.</p>
          <p className="mt-2 md:mt-0">Not affiliated with Valve Corporation.</p>
        </div>
      </div>
    </footer>
  );
}