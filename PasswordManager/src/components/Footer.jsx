import React from 'react'

const Footer = () => {
  return (
    <div className='bg-slate-800 text-white flex flex-col items-center justify-center min-h-[63px] bottom-0 w-full'>
      <div className="logo font-bold text-2xl">
        <span className="text-green-500">&lt;</span>
        Pass
        <span className="text-green-500">OP/&gt; </span>
      </div>
      <div>
        Copyright © 2026, Made by Ajit Kumar Rai
      </div>
    </div>
  );
}

export default Footer
