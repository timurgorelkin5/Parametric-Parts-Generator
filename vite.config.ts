import tailwind from "@tailwindcss/vite";
export default {plugins:[tailwind()],base:"./",build:{target:"esnext"},server:{strictPort:true}};
