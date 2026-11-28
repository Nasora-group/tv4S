// Accès sénégalais : flux publics M3U et chaînes officielles des diffuseurs.
(function(root){
  const channels=[
    {name:'RTS 1',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.rts.sn/tv/rts-1?type=100',externalUrl:'https://www.rts.sn/tv/rts-1?type=100',sourceLabel:'Site officiel RTS'},
    {name:'RTS 2',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.rts.sn/tv/rts-2',externalUrl:'https://www.rts.sn/tv/rts-2',sourceLabel:'Site officiel RTS'},
    {name:'2STV',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.youtube.com/channel/UCeLEGbj240J6JhpP7ba8GwA/live',youtubeChannelId:'UCeLEGbj240J6JhpP7ba8GwA',externalUrl:'https://www.youtube.com/channel/UCeLEGbj240J6JhpP7ba8GwA/live',sourceLabel:'YouTube officiel'},
    {name:'TFM',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.youtube.com/channel/UC5NQ49FVRIAuWE1el6L2gkg/live',youtubeChannelId:'UC5NQ49FVRIAuWE1el6L2gkg',externalUrl:'https://www.youtube.com/channel/UC5NQ49FVRIAuWE1el6L2gkg/live',sourceLabel:'YouTube officiel'},
    {name:'Sen TV',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.youtube.com/channel/UCKbMNmSR3KlI9v3xeInHEYA/live',youtubeChannelId:'UCKbMNmSR3KlI9v3xeInHEYA',externalUrl:'https://www.youtube.com/channel/UCKbMNmSR3KlI9v3xeInHEYA/live',sourceLabel:'YouTube officiel D-Media'},
    {name:'Walf TV',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.youtube.com/channel/UCLx-m9nUdtVEF56rVQy_75Q/live',youtubeChannelId:'UCLx-m9nUdtVEF56rVQy_75Q',externalUrl:'https://www.youtube.com/channel/UCLx-m9nUdtVEF56rVQy_75Q/live',sourceLabel:'YouTube officiel'},
    {name:'iTV Sénégal',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.youtube.com/channel/UCIdNAY1QlzXahhX6lsZv2kg/live',youtubeChannelId:'UCIdNAY1QlzXahhX6lsZv2kg',externalUrl:'https://www.youtube.com/channel/UCIdNAY1QlzXahhX6lsZv2kg/live',sourceLabel:'YouTube officiel Emedia'},
    {name:'7TV',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.youtube.com/channel/UC32mUY43bA0yIrLfqcCNwww/live',youtubeChannelId:'UC32mUY43bA0yIrLfqcCNwww',externalUrl:'https://www.youtube.com/channel/UC32mUY43bA0yIrLfqcCNwww/live',sourceLabel:'YouTube / site 7TV'},
    {name:'Leral TV',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.youtube.com/channel/UCI-RtAV5YIkjJvZMS3NNDIw/live',youtubeChannelId:'UCI-RtAV5YIkjJvZMS3NNDIw',externalUrl:'https://www.youtube.com/channel/UCI-RtAV5YIkjJvZMS3NNDIw/live',sourceLabel:'YouTube officiel Leral'},
    {name:'Seneweb TV',country:'SN',group:'Télévision sénégalaise',language:'Français;Wolof',url:'https://www.youtube.com/channel/UCUotxi5bHZo2hVxyn6Ss6RQ/live',youtubeChannelId:'UCUotxi5bHZo2hVxyn6Ss6RQ',externalUrl:'https://www.youtube.com/channel/UCUotxi5bHZo2hVxyn6Ss6RQ/live',sourceLabel:'YouTube officiel Seneweb'},
  ];
  const api={channels};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NdallaSenegal=api;
})(typeof globalThis!=='undefined'?globalThis:this);
