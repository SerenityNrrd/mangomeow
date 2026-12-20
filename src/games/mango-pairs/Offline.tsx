import MangoPairs from './MangoPairs'

// Bundle only this game's illustrations and recordings. The Android WebView
// has no network access, and this entry never loads in the website build.
const media = import.meta.glob<string>([
  '/packs/media/en/{cat,dog,sun,bed,cup,cow,pig,egg,eye,ball,fish,bird,duck,tree,nose,milk,star,rice,boat,frog,house,mango,chair,mouse,goat,shoes,spoon,clock,horse,grapes,bee,chicken,banana,tomato,flower,carabao}.mp3',
  '/packs/media/fil/{pusa,aso,araw,kama,tasa,baka,baboy,itlog,mata,bola,isda,ibon,pato,puno,ilong,gatas,bituin,kanin,bangka,palaka,bahay,mangga,upuan,daga,kambing,sapatos,kutsara,orasan,kabayo,ubas,bubuyog,manok,saging,kamatis,bulaklak,kalabaw}.mp3',
  '/packs/media/pics/read/{cat,dog,sun,bed,cup,cow,pig,egg,eye,ball,fish,bird,duck,tree,nose,milk,star,rice,boat,frog,house,mango,chair,mouse,goat,shoes,spoon,clock,horse,grapes,bee,chicken,banana,tomato,flower,carabao}.svg',
], { eager: true, import: 'default', query: '?inline' })

export default function Offline() {
  return <MangoPairs picture={id => media['/packs/media/pics/read/' + id + '.svg']}
    voice={(word, lang) => media['/packs/media/' + lang + '/' + word + '.mp3']}/>
}
