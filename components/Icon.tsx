import React from 'react';

interface IconProps {
  name: string;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, className = "w-6 h-6" }) => {
  const icons: { [key: string]: React.ReactElement } = {
    // =================================================================
    // [1. 복구된 원본 아이콘들] - 추첨기, 스티커, 도구 등
    // =================================================================
    'raffle': (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 492 492" xmlSpace="preserve" className={className}>
        <path style={{fillRule:'evenodd',clipRule:'evenodd',fill:'#212121'}} d="M204.668 425.324c-.192 0-.408 0-.624-.024a5.748 5.748 0 0 1-5.112-6.336c4.32-40.824-8.496-59.616-19.8-76.2-7.56-11.064-14.688-21.528-15.144-36.312-.096-3.168 2.4-5.832 5.568-5.928s5.832 2.4 5.928 5.568c.36 11.424 6 19.704 13.152 30.168 11.808 17.304 26.496 38.856 21.72 83.904a5.705 5.705 0 0 1-5.688 5.16zM272.684 428.204a5.757 5.757 0 0 1-5.76-5.664c-.048-3.24-.096-6.312-.168-9.264-.336-17.568-.6-30.264 2.928-40.296 1.056-3 4.344-4.584 7.344-3.528 3 1.056 4.584 4.344 3.528 7.344-2.832 8.064-2.616 19.896-2.28 36.264.048 2.976.12 6.048.168 9.336.048 3.192-2.496 5.808-5.664 5.832-.024-.024-.048-.024-.096-.024z"/>
        <g>
          <path style={{fillRule:'evenodd',clipRule:'evenodd',fill:'#212121'}} d="M246.26 431.06c-24.888 0-49.008-4.872-71.736-14.496-21.96-9.288-41.664-22.584-58.584-39.504-16.92-16.92-30.216-36.648-39.504-58.584-9.624-22.728-14.496-46.872-14.496-71.736s4.872-49.008 14.496-71.736c9.288-21.96 22.584-41.664 39.504-58.584s36.648-30.216 58.584-39.504c22.728-9.624 46.848-14.497 71.736-14.497 24.888 0 49.008 4.872 71.736 14.496 21.96 9.288 41.664 22.584 58.584 39.504 16.92 16.92 30.216 36.648 39.504 58.584 9.624 22.728 14.496 46.872 14.496 71.736s-4.872 49.008-14.496 71.736c-9.288 21.96-22.584 41.664-39.504 58.584-16.92 16.92-36.648 30.216-58.584 39.504-22.728 9.625-46.848 14.497-71.736 14.497zm0-357.12c-23.328 0-45.96 4.56-67.248 13.584-20.592 8.688-39.072 21.168-54.936 37.032-15.864 15.864-28.344 34.344-37.032 54.936-9.024 21.288-13.584 43.92-13.584 67.248s4.56 45.96 13.584 67.248c8.712 20.568 21.168 39.048 37.032 54.936 15.864 15.864 34.344 28.32 54.936 37.032 21.288 9 43.92 13.584 67.248 13.584s45.96-4.56 67.248-13.584c20.568-8.712 39.048-21.168 54.936-37.032 15.864-15.864 28.32-34.344 37.032-54.936 9-21.288 13.584-43.92 13.584-67.248s-4.56-45.96-13.584-67.248c-8.712-20.568-21.168-39.048-37.032-54.936-15.864-15.864-34.344-28.32-54.936-37.032C292.22 78.5 269.588 73.94 246.26 73.94z"/>
        </g>
        <g>
          <path style={{fillRule:'evenodd',clipRule:'evenodd',fill:'#212121'}} d="M169.748 312.044a5.775 5.775 0 0 1-5.76-5.592c-.192-6.144-.264-101.832-.072-107.76.192-5.904 2.184-11.04 5.784-14.88a19.607 19.607 0 0 1 12.696-6.144c5.664-.504 11.112 1.224 14.904 4.704 4.152 3.816 6.264 9.36 6.288 16.512a5.746 5.746 0 0 1-5.76 5.76 5.761 5.761 0 0 1-5.76-5.76c0-3.792-.864-6.504-2.544-8.04-2.088-1.92-5.208-1.8-6.12-1.728-5.688.504-7.848 5.664-7.968 9.912-.168 5.424-.096 101.472.072 107.064.096 3.168-2.4 5.832-5.568 5.928-.072.024-.12.024-.192.024zM275.132 380.612a5.765 5.765 0 0 1-5.376-7.824c7.2-18.744 26.856-37.248 44.184-53.568 7.56-7.128 14.712-13.848 19.944-19.8 6.336-7.176 7.872-11.016 8.064-12.984.192-2.064-.624-4.968-2.544-6.336-1.176-.816-2.88-1.776-5.736-1.896-4.344-.168-9.912 1.8-16.08 5.688-1.056.672-5.184 3.84-9.552 7.2-6.696 5.16-15.888 12.192-23.472 17.568a5.774 5.774 0 0 1-8.04-1.392 5.774 5.774 0 0 1 1.392-8.04c7.392-5.232 16.488-12.192 23.112-17.28 5.856-4.512 9-6.888 10.416-7.8 9.504-6 23.184-11.472 34.56-3.504 5.856 4.104 7.944 11.448 7.392 16.896-1.104 11.328-14.568 24-31.584 40.056-16.44 15.48-35.064 33.048-41.328 49.344-.84 2.28-3.024 3.672-5.352 3.672z"/>
          <path style={{fillRule:'evenodd',clipRule:'evenodd',fill:'#212121'}} d="M198.308 268.076a5.762 5.762 0 0 1-5.76-5.688c-.144-11.328-.864-68.616-.264-84.696.456-12.048 9.912-19.224 18.816-19.224h.048c5.232.024 9.84 1.416 13.32 4.056 3.168 2.4 6.984 7.008 7.008 15.36.024 3.192-2.568 5.76-5.736 5.784h-.024c-3.168 0-5.736-2.568-5.76-5.736 0-2.16-.024-7.92-8.832-7.944h-.024c-2.712 0-7.08 2.208-7.296 8.136-.576 15.816.12 72.84.264 84.12.048 3.192-2.496 5.784-5.688 5.832h-.072z"/>
          <path style={{fillRule:'evenodd',clipRule:'evenodd',fill:'#212121'}} d="M225.956 261.404a5.751 5.751 0 0 1-5.76-5.712c-.12-15.744-.192-73.752-.192-75.6l-.024-2.016c-.216-13.728-.288-18.336 3.72-23.28 4.416-5.448 11.88-8.4 19.008-7.488 4.752.6 8.904 2.496 12.048 5.472 3.384 3.24 5.328 7.608 5.424 12.312.144 6.192.168 14.592.192 22.728 0 2.16.024 4.296.024 6.336a5.731 5.731 0 0 1-5.736 5.784h-.024c-3.168 0-5.736-2.568-5.76-5.736 0-2.04-.024-4.176-.024-6.36-.024-8.064-.048-16.416-.192-22.512-.072-2.76-2.04-5.952-7.392-6.648-3.168-.408-6.72.96-8.616 3.312-1.272 1.584-1.344 3.84-1.152 15.864l.024 2.064v.072c0 .6.096 59.688.192 75.576a5.762 5.762 0 0 1-5.712 5.808c-.024.024-.048.024-.048.024z"/>
          <path style={{fillRule:'evenodd',clipRule:'evenodd',fill:'#212121'}} d="M281.276 309.716a5.746 5.746 0 0 1-5.76-5.76c0-8.376.096-31.08.192-55.104.12-28.224.24-57.384.24-70.032 0-7.776-6-7.776-8.28-7.776-7.32 0-7.32 5.928-7.32 7.896 0 .504.192 52.248 0 80.04a5.746 5.746 0 0 1-5.808 5.712 5.746 5.746 0 0 1-5.712-5.808c.192-27.72 0-79.416 0-79.92 0-7.944 3.288-12.504 6.048-14.928 3.288-2.904 7.848-4.488 12.792-4.488 8.76 0 13.512 3.84 15.936 7.056 2.472 3.264 3.84 7.608 3.84 12.24 0 12.648-.12 41.832-.24 70.08-.096 24.024-.192 46.704-.192 55.056.024 3.144-2.568 5.736-5.736 5.736z"/>
        </g>
      </svg>
    ),
    'settings': (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" xmlSpace="preserve" className={className}><path fill="currentColor" d="M100.932 123.348c-12.1 0-21.9-9.8-21.9-21.9s9.8-22 21.9-22 21.9 9.9 21.9 22-9.8 21.9-21.9 21.9zm0-40c-10 0-18.1 8.1-18.1 18.1s8.1 18 18.1 18 18-8.1 18-18-8.1-18.1-18-18.1z"/><path fill="currentColor" d="M90.232 147.248h-.4c-7-1.6-13.6-4.8-19.3-9.3-.4-.3-.7-.8-.7-1.3s.1-1 .4-1.5l2.7-3.4c-3.7-3.2-6.8-7.1-9.1-11.4l-4 1.9c-1 .5-2.2.1-2.7-.9-3.1-6.5-4.7-13.5-4.7-20.8 0-.5.2-1 .6-1.4.4-.4.9-.6 1.4-.6h4.4c.2-4.9 1.3-9.7 3.3-14.3l-4-1.9c-.5-.2-.8-.6-1-1.1-.2-.5-.1-1 .1-1.5 3-6.5 7.6-12.3 13.2-16.8.8-.7 2.1-.6 2.8.3l2.8 3.4c4-2.9 8.4-5 13.2-6.4l-1-4.3c-.1-.5 0-1.1.3-1.5.3-.4.7-.8 1.2-.9 6.9-1.6 14.4-1.6 21.3-.1 1.1.2 1.7 1.3 1.5 2.4l-1 4.3c4.7 1.3 9.2 3.5 13.2 6.3l2.7-3.4c.3-.4.8-.7 1.3-.7.5-.1 1 .1 1.5.4 5.6 4.5 10.2 10.3 13.3 16.7.2.5.3 1 .1 1.5-.2.5-.5.9-1 1.1l-4 1.9c2 4.6 3.1 9.4 3.3 14.3l4.3-.1c.5 0 1 .2 1.4.6.4.4.6.9.6 1.4 0 7.5-1.6 14.5-4.7 21-.2.5-.6.8-1.1 1s-1 .1-1.5-.1l-4-1.9c-2.3 4.3-5.4 8.2-9.1 11.5l2.7 3.4c.7.9.5 2.1-.3 2.8-5.6 4.5-12.3 7.7-19.2 9.3-1.1.3-2.1-.4-2.4-1.5l-1-4.3c-4.9.9-9.7.9-14.6 0l-1 4.3c-.1.5-.4 1-.9 1.2-.2.3-.5.4-.9.4zm-15.6-11.2c4.3 3.1 9.1 5.4 14.1 6.8l.9-4.2c.1-.5.4-1 .9-1.2.4-.3 1-.4 1.5-.3 5.6 1.3 11.1 1.3 16.8 0 .5-.1 1.1 0 1.5.3s.8.7.9 1.2l1 4.2c5.1-1.4 9.9-3.7 14.1-6.8l-2.7-3.4c-.7-.9-.5-2.1.3-2.8 4.4-3.5 8-8 10.4-13.1.5-1 1.7-1.4 2.7-.9l3.9 1.9c2.1-4.9 3.3-10.1 3.5-15.4l-4.3.1c-.5 0-1-.2-1.4-.6-.4-.4-.6-.9-.6-1.4 0-5.7-1.3-11.2-3.8-16.4-.5-1-.1-2.2.9-2.7l3.9-1.9c-2.5-4.6-5.9-8.8-9.8-12.2l-2.7 3.4c-.7.9-1.9 1-2.8.3-4.5-3.5-9.6-6-15.1-7.2-1.1-.2-1.7-1.3-1.5-2.4l.9-4.2c-5.1-1-10.6-1-15.7 0l1 4.2c.1.5 0 1.1-.3 1.5-.3.4-.7.8-1.2.9-5.5 1.2-10.7 3.7-15.1 7.3-.9.7-2.1.6-2.8-.3l-2.7-3.3c-3.9 3.5-7.3 7.7-9.8 12.3l3.9 1.9c1 .5 1.4 1.7.9 2.6-2.5 5.2-3.7 10.6-3.7 16.3 0 1.1-.9 2.1-2 2.1l-4.2-.2c.2 5.3 1.4 10.4 3.5 15.3l3.9-1.9c.5-.2 1-.3 1.5-.1s.9.5 1.1 1c2.5 5.1 6.1 9.6 10.5 13.1.4.3.7.8.7 1.3s-.1 1-.4 1.5l-2.6 3.4z"/></svg>
    ),
    'sticker': (
       <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className={className}>
         <circle cx="24" cy="24" r="23" style={{fill: '#ffce52'}} />
         <ellipse cx="33" cy="18" rx="3" ry="4" style={{fill: '#273941'}} />
         <ellipse cx="15" cy="18" rx="3" ry="4" style={{fill: '#273941'}} />
         <path style={{fill: '#273941'}} d="M24 39c-7.72 0-14-5.832-14-13h2c0 6.065 5.383 11 12 11s12-4.935 12-11h2c0 7.168-6.28 13-14 13z" />
       </svg>
    ),
    'sticker-like': (
      <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" x="0" y="0" viewBox="0 0 512 512" xmlSpace="preserve" className={className}><style>{`.st1{fill:#edf3fc}.st3{fill:#ffbe1b}.st10{fill:#5d8ef9}`}</style><path className="st1" d="M255.999 40.928c-118.778 0-215.071 96.294-215.071 215.074 0 118.776 96.292 215.068 215.071 215.068S471.07 374.778 471.07 256.002c0-118.78-96.293-215.074-215.071-215.074z"/><path d="M381.407 207.456h-81.964c-9.08 0-10.778-7.191-7.534-16.765 3.198-9.442 6.567-21.166 6.567-35.865 0-18.414-10.757-41.97-28.877-41.97-11.236 0-7.264 32.144-22.979 66.615-8.754 19.201-31.548 51.729-41.031 60.3v96.463c4.617 7.395 17.269 23.91 38.191 23.91 19.279 0 106.609-.065 106.609-.065 27.754 0 28.066-34.917 9.716-37.921l4.978.175c17.566-1.894 24.937-33.098 2.472-38.779l4.189-.076c16.783-1.763 24.489-31.634 1.11-38.294l5.55-.562c24.931-.35 26.578-37.101 3.003-37.166z" style={{fill:'#8ac9f9'}}/><path className="st3" d="M205.588 230.008v118.035c0 6.687-5.429 12.102-12.103 12.102H148.35c-6.688 0-12.102-5.415-12.102-12.102V230.008c0-6.673 5.414-12.103 12.102-12.103h45.135c6.674 0 12.103 5.43 12.103 12.103z"/></svg>
    ),
    'sticker-star': (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" xmlSpace="preserve" className={className}><circle fill="#FFE352" cx="256" cy="256" r="246"/><circle fill="#FFB236" cx="256" cy="256" r="200"/><path fill="#FFE352" d="m256 85.777 50.061 101.434L418 203.477l-81 78.956 19.121 111.486L256 341.282l-100.122 52.637L175 282.433l-81-78.956 111.939-16.266z"/></svg>
    ),
    'sticker-smile': (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className={className}><g id="_02-smile" data-name="02-smile"><circle cx="24" cy="24" r="23" style={{fill:'#ffce52'}}/><ellipse style={{fill: '#273941'}} cx="33" cy="18" rx="3" ry="4"/><ellipse style={{fill: '#273941'}} cx="15" cy="18" rx="3" ry="4"/><path style={{fill: '#273941'}} d="M24 39c-7.72 0-14-5.832-14-13h2c0 6.065 5.383 11 12 11s12-4.935 12-11h2c0 7.168-6.28 13-14 13z"/></g></svg>
    ),
    'sticker-question': (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" xmlSpace="preserve" className={className}><circle fill="#6E83B7" cx="256" cy="256" r="246"/><circle fill="#466089" cx="256" cy="256" r="200"/><g><path fill="#EDEFF1" d="M276.02 351h-40v-89.36c0-23.401 19.097-42.439 42.571-42.439 20.087 0 36.429-16.194 36.429-36.101 0-19.905-16.342-36.1-36.429-36.1h-45.143c-20.087 0-36.429 16.194-36.429 36.1h-40c0-41.962 34.286-76.1 76.429-76.1h45.143c42.143 0 76.429 34.138 76.429 76.1s-34.286 76.1-76.429 76.1c-1.418 0-2.571 1.095-2.571 2.439V351z"/><circle fill="#EDEFF1" cx="256" cy="395" r="26"/></g></svg>
    ),
    'sticker-homework': (
      <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" viewBox="0 0 64 64" className={className}><defs><linearGradient id="a" x1="32" y1="57.02" x2="32" y2="19" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#54a5ff"/><stop offset="1" stopColor="#8ad3fe"/></linearGradient><linearGradient id="b" x1="11" y1="34.5" x2="32" y2="34.5" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#d3e6f5"/><stop offset="1" stopColor="#f0f7fc"/></linearGradient><linearGradient id="c" x1="32" x2="53" xlinkHref="#b"/><linearGradient id="d" x1="43" y1="40" x2="43" y2="7" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fe9661"/><stop offset="1" stopColor="#ffb369"/></linearGradient></defs><g id="Homework"><path d="M53 19h2a2 2 0 0 1 2 2v31a2 2 0 0 1-2 2H38.8a3.36 3.36 0 0 0-2.8 1.5c-1.2 1.82-3 1.5-5.2 1.5-3.07 0-2.53-3-5.6-3H9a2 2 0 0 1-2-2V21a2 2 0 0 1 2-2h2" style={{fill:'url(#a)'}}/><path d="M32 19v34a6.75 6.75 0 0 0-5.61-3H13a2 2 0 0 1-2-2V18a2 2 0 0 1 2-2h13.39A6.75 6.75 0 0 1 32 19z" style={{fill:'url(#b)'}}/><path d="M46 16h5a2 2 0 0 1 2 2v30a2 2 0 0 1-2 2H37.61A6.75 6.75 0 0 0 32 53V19c2.17-3.25 5.17-3 8-3" style={{fill:'url(#c)'}}/><path style={{fill:'#b4cde1'}} d="M27 44h-1v-5a1 1 0 0 0-2 0v5h-2v-6a1 1 0 0 0-2 0v6h-2v-3a1 1 0 0 0-2 0v3h-1a1 1 0 0 0 0 2h12a1 1 0 0 0 0-2zM27 23h-9a1 1 0 0 1 0-2h9a1 1 0 0 1 0 2zM27 28H16a1 1 0 0 1 0-2h11a1 1 0 0 1 0 2zM25 33h-9a1 1 0 0 1 0-2h9a1 1 0 0 1 0 2z"/><path d="m46 35-3 5-3-5V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2z" style={{fill:'url(#d)'}}/><path style={{fill:'#b4cde1'}} d="M46 35a5 5 0 0 0-6 0l3 5z"/><path style={{fill:'#eb7f58'}} d="M40 14h6v4h-6z"/></g></svg>
    ),
    'sticker-love': (
      <svg id="_50" data-name="50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" className={className}><circle cx="256" cy="256" r="256" style={{fill:'#f9eaa5'}}/><path d="M403 288.18 273.19 418a24.3 24.3 0 0 1-34.38 0L131.06 310.27 109 288.18a88.35 88.35 0 1 1 124.92-124.94l22.08 22.1 22.09-22.1A88.34 88.34 0 0 1 403 288.18z" style={{fill:'#e52e44'}}/></svg>
    ),
    'tag': (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6Z" />
        </svg>
    ),
    'calculator': (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V13.5Zm0 2.25h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V18Zm2.498-6.75h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V13.5Zm0 2.25h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V18Zm2.504-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5Zm0 2.25h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V18Zm2.498-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5ZM8.25 6h7.5v2.25h-7.5V6ZM12 2.25c-1.892 0-3.758.11-5.593.322C5.307 2.7 4.5 3.65 4.5 4.757V19.5a2.25 2.25 0 0 0 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25V4.757c0-1.108-.806-2.057-1.907-2.185A48.507 48.507 0 0 0 12 2.25Z" />
</svg>

    ),
    'new-canvas': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
      </svg>
    ),
    select: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672ZM12 2.25V4.5m5.834.166-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243-1.59-1.59" />
      </svg>
    ),
    hand: (
       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.05 4.575a1.575 1.575 0 1 0-3.15 0v3m3.15-3v-1.5a1.575 1.575 0 0 1 3.15 0v1.5m-3.15 0 .075 5.925m3.075.75V4.575m0 0a1.575 1.575 0 0 1 3.15 0V15M6.9 7.575a1.575 1.575 0 1 0-3.15 0v8.175a6.75 6.75 0 0 0 6.75 6.75h2.018a5.25 5.25 0 0 0 3.712-1.538l1.732-1.732a5.25 5.25 0 0 0 1.538-3.712l.003-2.024a.668.668 0 0 1 .198-.471 1.575 1.575 0 1 0-2.228-2.228 3.818 3.818 0 0 0-1.12 2.687M6.9 7.575V12m6.27 4.318A4.49 4.49 0 0 1 16.35 15m.002 0h-.002" />
      </svg>
    ),
    pen: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
      </svg>
    ),
    highlighter: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42" />
      </svg>
    ),
      text: (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            xmlSpace="preserve"
            viewBox="0 0 6.827 6.827"
            className={className}
            style={{
            shapeRendering: 'geometricPrecision',
            textRendering: 'geometricPrecision',
            }}
            fillRule="evenodd"
            clipRule="evenodd"
        >
            <g>
            <path fill="none" d="M0 0h6.827v6.827H0z" />
            <path fill="none" d="M.853.853h5.12v5.12H.853z" />
            <path
                d="M5.382 3.794a2.66 2.66 0 0 1-.595.139c-.15.02-.257.045-.318.072a.31.31 0 0 0-.195.292c0 .098.037.179.11.244.074.064.181.096.323.096.14 0 .266-.03.375-.092a.57.57 0 0 0 .242-.252.876.876 0 0 0 .058-.365v-.134zm.03.815a1.383 1.383 0 0 1-.39.244c-.124.047-.259.07-.402.07-.236 0-.418-.057-.545-.173a.574.574 0 0 1-.19-.443.593.593 0 0 1 .26-.499.893.893 0 0 1 .263-.119 2.58 2.58 0 0 1 .323-.055c.295-.035.512-.076.651-.126l.003-.094c0-.149-.035-.254-.104-.314-.093-.083-.232-.124-.415-.124-.172 0-.298.03-.38.09-.082.06-.143.166-.182.32l-.356-.05a.886.886 0 0 1 .16-.37.699.699 0 0 1 .322-.216c.14-.05.303-.077.488-.077.184 0 .333.023.448.066.115.043.2.097.254.163a.58.58 0 0 1 .113.248c.012.062.018.174.018.336v.487c0 .34.008.554.024.643a.81.81 0 0 0 .092.259h-.381a.771.771 0 0 1-.073-.266z"
                fill="#5f5f5f"
                fillRule="nonzero"
            />
            <path
                d="M1.817 3.654h1.008l-.31-.822a8.099 8.099 0 0 1-.21-.616c-.039.19-.092.38-.161.567l-.327.871zM.96 4.874l1.141-2.97h.424l1.216 2.97h-.448l-.347-.9H1.704l-.326.9H.96z"
                fill="#727272"
                fillRule="nonzero"
            />
            </g>
        </svg>
    ),
    bold: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 3h6.75c2.485 0 4.5 2.015 4.5 4.5S15.235 12 12.75 12H6V3zm0 9h7.5c2.071 0 3.75 1.679 3.75 3.75S15.571 21 13.5 21H6v-9z" />
      </svg>
    ),
    italic: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 3h6m-6.75 18h6.75M12 3l-3 18" />
      </svg>
    ),
    rectangle: (
      <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" className={className} fill="currentColor">
        <path d="M16 13.5H0v-10h16zm-15-1h14v-8H1z"/>
      </svg>
    ),
    circle: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
      </svg>
    ),
    triangle: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25L1.5 21.75h21L12 2.25z" />
        </svg>
    ),
    pentagon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25l9.49 6.908-3.626 11.454H6.136L2.51 9.158 12 2.25z" />
        </svg>
    ),
    eraser: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 25 25" className={className} fill="currentColor">
        <g id="eraser">
            <path d="M7 21.38h3.5a1 1 0 0 0 .68-.26l2.43-2.21a1.2 1.2 0 0 0 .67.27h.06a1.18 1.18 0 0 0 .8-.31l8.6-7.82a1.18 1.18 0 0 0 .08-1.68L16.7 1.51a1.13 1.13 0 0 0-.82-.39 1.21 1.21 0 0 0-.86.31l-8.6 7.81a1.17 1.17 0 0 0-.39.83 1.15 1.15 0 0 0 .21.69l-4.07 3.69a1.6 1.6 0 0 0-.52 1A1.42 1.42 0 0 0 2 16.56l4 4.37a1.4 1.4 0 0 0 1 .45zM7.09 10l8.61-7.83a.16.16 0 0 1 .12 0 .17.17 0 0 1 .14.05l7.14 7.87a.2.2 0 0 1 0 .26l-8.6 7.82a.21.21 0 0 1-.27 0l-.23-.29-3.36-3.7-3.56-3.93a.19.19 0 0 1 .01-.25zm-4.35 5.89a.4.4 0 0 1-.09-.32.58.58 0 0 1 .19-.38l4-3.67 6.05 6.66-2.4 2.19.33.37-.34-.37H7a.37.37 0 0 1-.31-.13z"/>
            <path d="M11.29 8.69a.5.5 0 0 0 .34-.13l4.44-4a.5.5 0 0 0 0-.71.49.49 0 0 0-.7 0L11 7.82a.5.5 0 0 0 .33.87zM9.07 10.71a.5.5 0 0 0 .34-.13l.74-.67a.5.5 0 0 0-.68-.74l-.74.67a.5.5 0 0 0 0 .71.49.49 0 0 0 .34.16zM18.5 22h-12a.5.5 0 0 0 0 1h12a.5.5 0 0 0 0-1zM23.69 22a.5.5 0 0 0-.38 0 .36.36 0 0 0-.16.11.5.5 0 0 0 .35.85.43.43 0 0 0 .19 0 .36.36 0 0 0 .16-.11.48.48 0 0 0 0-.7.36.36 0 0 0-.16-.15zM21.5 22h-1a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1z"/>
        </g>
      </svg>
    ),
    upload: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
      </svg>
    ),
    save: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
    ),
    zoomIn: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
      </svg>
    ),
    zoomOut: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM13.5 10.5h-6" />
      </svg>
    ),
    trash: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
      </svg>
    ),
    undo: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
      </svg>
    ),
    redo: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l6-6m0 0l-6-6m6 6H9a6 6 0 000 12h3" />
      </svg>
    ),
    'cloud-upload': (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75z" />
        </svg>
    ),
    'cloud-download': (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75v6.75m0 0-3-3m3 3 3-3m-8.25 6a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
        </svg>
    ),
    'share': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.186 2.25 2.25 0 0 0-3.933 2.186Z" />
      </svg>
    ),
    'copy': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375-3.375-3.375m0 0A9.01 9.01 0 0 1 12 5.625a9.01 9.01 0 0 1 7.5 4.25" />
      </svg>
    ),
    'exit': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
      </svg>
    ),
    'present': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" />
      </svg>
    ),
    'arrow-left-circle': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 9-3 3m0 0 3 3m-3-3h7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
    'arrow-right-circle': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m12.75 15 3-3m0 0-3-3m3 3h-7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
    'fit-to-screen': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
      </svg>
    ),
    'arrows-right-left': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
      </svg>
    ),
    'arrows-up-down': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
      </svg>
    ),
    // =================================================================
    // [2. 새로 추가된 기능 아이콘들] - 기존 리스트에는 없었지만 필요한 것들
    // =================================================================
    'checklist': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
    'timer': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
    'menu': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
      </svg>
    ),
    'photo': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
      </svg>
    ),
    'shapes': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 8.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 15.75V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
      </svg>
    ),
    'layers': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L12 15 6.429 12" />
      </svg>
    ),
    'eye': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.432 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
      </svg>
    ),
    'eye-slash': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
      </svg>
    ),
    'fullscreen': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
      </svg>
    ),
    'exit-fullscreen': (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9V4.5M9 9H4.5M9 9 3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5M15 15l5.25 5.25" />
      </svg>
    ),
  };

  return icons[name] || <div />;
};