import { MyDisplay } from "../core/myDisplay";
import { Val } from "../libs/val";
import { CircleGeometry, Mesh, MeshBasicMaterial, Object3D, Vector2 } from "three";
import { Canvas } from "../core/canvas";
import { MyObject3D } from "../core/myObject3D";
import { Util } from "../libs/util";


// -----------------------------------------
//
// -----------------------------------------
export class Contents extends MyDisplay {

  public static BASE_WIDTH: number = 50
  public static BASE_HEIGHT: number = 50

  private _threshold: Val = new Val(128) // 2値化の閾値
  private _detaSize: number = Contents.BASE_WIDTH
  private _comments: Comment[] = []
  private _fire: Fire

  constructor(opt:any) {
    super(opt)

    const cvs = document.createElement('canvas')
    this.el.appendChild(cvs)
    cvs.style.opacity = '0'

    this._fire = new Fire({
      el: cvs
    })
    

    for(let i = 0; i < this._detaSize; i++) {
      const comment = document.createComment('')
      this._comments.push(comment)
      document.body.appendChild(comment)
    }
  }

  protected _update(): void {
    super._update();

    
    const data = this._fire.getColorData()
    if(!data) return

    const rate = window.innerWidth / window.outerWidth
    let strA = '0'
    let strB = '_'
    if(rate < 0.4) {
      strA = '00'
      strB = '__'
    }
    if(rate < 0.25) {
      strA = '000'
      strB = '___'
    }


    const lines: Array<Array<string>> = []

    // 2値化処理
    for (let i = 0; i < data.length; i += 4) {
      // グレースケールに変換
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
      
      // 2値化
      const binary = gray > this._threshold.val ? 255 : 0
      
      // data[i] = binary     // R
      // data[i + 1] = binary // G
      // data[i + 2] = binary // B
      // data[i + 3] = 255   // A (透明度は変更しない)

      const ix = Math.floor(i / 4 / this._detaSize)
      const iy = i % (4 * this._detaSize)

      if(!lines[ix]) {
        lines[ix] = []
      }
      lines[ix][iy] = binary == 0 ? strA : strB
    }

    // linesをコメントに反映
    this._comments.forEach((comment, index) => {
      comment.textContent = lines[index].join('')
    })
  }

  protected _resize(): void {
    super._resize();
  }
}


export class Fire extends Canvas {
  private _con: Object3D;
  private _pts: Array<Array<FirePt>> = [];

  constructor(opt: any) {
    super(opt);

    this._con = new Object3D();
    this.mainScene.add(this._con);

    const geo = new CircleGeometry(0.5, 64)
    const mat = new MeshBasicMaterial({
      color: 0xff0000,
    })

    for(let i = 0; i < 4; i++) {
      this._pts[i] = []
      for(let j = 0; j < 30; j++) {
        const pt = new FirePt(geo, mat)
        this._pts[i].push(pt)
        this._con.add(pt)
      }
    }

    this._resize();
    this._update();
  }

  protected _update(): void {
    super._update();

    // const windowHeight = window.innerHeight
    // const screenHeight = window.outerHeight
    const rate = window.innerWidth / window.outerWidth
    // console.log(rate)
    // const windowTop = window.screenY
    // console.log(windowTop / screen.height)
    const rateUp = Util.map(rate, 1, 0, 0.14, 0.8)
    const rateBaku = Util.map(rate, 1, 0, 0.14, 0.15)
    // const rateB = Util.map(windowTop / screen.height, 1, 0, 0, 0.8)

    // const color = Util.map(rate, 0, 255, 0, 1)
    // document.body.style.backgroundColor = `rgba(${color}, ${color}, ${color}, 1)`

    const center = new Vector2(Math.sin(this._c * 5) * this.renderSize.width * 0.05 * Util.map(rateUp, 1, 0, 0, 1), Util.map(rateUp, this.renderSize.height * 0.5, 0, 0, 1))

    this._pts.forEach((row, i) => {
      const ang = (360 / this._pts.length) * i + this._c * 2
      const radius = Util.map(ang % 360, this.renderSize.width * 0, this.renderSize.width * 0.75, 0, 360) * Util.map(rateBaku, 0, 1, 0, 1)
      const scale = Util.map(ang % 360, 8, 1, 0, 360)
      row.forEach((pt, j) => {
        const rad = Util.radian((360 / row.length) * j)
        pt.position.x = center.x + Math.cos(rad) * radius
        pt.position.y = center.y + Math.sin(rad) * radius

        pt.scale.set(scale, scale, 1)
      })
    })

    if (this.isNowRenderFrame()) {
      this._render();
    }
  }

  private _render(): void {
    this.renderer.setClearColor(0xffffff, 1);
    this.renderer.render(this.mainScene, this.cameraPers);
  }

  public isNowRenderFrame(): boolean {
    const it = 1;
    return this.isRender && this._c % it == 0;
  }

  _resize(): void {
    super._resize();

    const w = Contents.BASE_WIDTH
    const h = Contents.BASE_HEIGHT

    const pixelRatio: number = 1;

    this.renderSize.width = w;
    this.renderSize.height = h;

    this._updateOrthCamera(this.cameraOrth, w, h);
    this._updatePersCamera(this.cameraPers, w, h);

    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(w, h);
  }
}


export class FirePt extends MyObject3D {

  constructor(geo: CircleGeometry, mat: MeshBasicMaterial) {
    super();

    this.add(new Mesh(geo, mat))
  }


  protected _update(): void {
    super._update();
  }

  protected _resize(): void {
    super._resize();
  }
}