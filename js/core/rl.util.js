(function(){
'use strict';
var U = RL.Util = {};
U.clamp = function(n,a,b){ return Math.max(a, Math.min(b,n)); };
U.randInt = function(min,max){ return Math.floor(Math.random()*(max-min+1))+min; };
U.randChoice = function(arr){ return arr[Math.floor(Math.random()*arr.length)]; };
U.shuffle = function(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; };
U.inBounds = function(x,y){ return x>=0 && y>=0 && x<RL.Const.WIDTH && y<RL.Const.HEIGHT; };
})();