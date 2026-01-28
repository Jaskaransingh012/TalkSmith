export interface ThreeDButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
}

export const Button: React.FC<ThreeDButtonProps> = ({ children, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="px-6 py-3 bg-emerald-500 text-white font-semibold rounded-lg
                 shadow-[0_6px_0_0_rgb(5,150,105),0_8px_12px_-2px_rgba(0,0,0,0.4)]
                 hover:shadow-[0_4px_0_0_rgb(5,150,105),0_6px_10px_-2px_rgba(0,0,0,0.4)]
                 hover:translate-y-[2px]
                 active:shadow-[0_0px_0_0_rgb(5,150,105),0_2px_4px_-2px_rgba(0,0,0,0.4)]
                 active:translate-y-[6px]
                 transition-all duration-150"
    >
      {children}
    </button>
  );
}
