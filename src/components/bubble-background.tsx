import type {CSSProperties,ReactNode} from "react";

const bubbles=[
 {top:78,right:-26,size:130},
 {top:210,left:-34,size:92},
 {top:262,right:28,size:44},
 {top:104,left:36,size:24},
 {top:"62%",left:-50,size:150},
 {top:"79%",right:-40,size:90},
] satisfies (CSSProperties & {size:number})[];

export default function BubbleBackground({children}:{children:ReactNode}){
 return <div className="bubble-background">
  <div className="bubble-decoration" aria-hidden="true">
   {bubbles.map(({size,...position},i)=><span key={i} style={{...position,width:size,height:size}}/>)}
  </div>
  <div className="storefront-content">{children}</div>
 </div>;
}