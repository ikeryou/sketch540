import { MyDisplay } from '../core/myDisplay';
import { Mesh, OrthographicCamera, PerspectiveCamera, Points, Scene, WebGLRenderer } from 'three';
import { Rect } from '../libs/rect';
export class Canvas extends MyDisplay {
  public cameraPers: PerspectiveCamera;
  public cameraOrth: OrthographicCamera;

  public renderer: WebGLRenderer;
  public mainScene: Scene;

  public isRender: boolean = true;
  public renderSize: Rect = new Rect();


  // WebGLコンテキストを取得
  public get glContext(): WebGLRenderingContext | WebGL2RenderingContext {
    return this.renderer.getContext();
  }

  // 特定のコンテキストを取得するメソッド
  public getContext(contextType: '2d' | 'webgl' | 'webgl2', contextAttributes?: any): RenderingContext | null {
    return this.canvas.getContext(contextType, contextAttributes);
  }

  // canvas要素を直接取得
  public get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  // WebGLRendererで描画したcanvasの色情報を取得
  public getColorData(x: number = 0, y: number = 0, width?: number, height?: number): Uint8Array | null {
    try {
      const w = width || this.canvas.width;
      const h = height || this.canvas.height;
      
      // RGBA形式のピクセルデータを格納する配列
      const pixels = new Uint8Array(w * h * 4);
      
      // WebGLコンテキストからピクセルデータを読み取り
      const gl = this.glContext;
      gl.readPixels(x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      
      return pixels;
    } catch (error) {
      console.error('色情報の取得に失敗しました:', error);
      return null;
    }
  }

  // 特定のピクセルの色情報を取得
  public getPixelColor(x: number, y: number): { r: number, g: number, b: number, a: number } | null {
    try {
      const pixels = new Uint8Array(4);
      const gl = this.glContext;
      
      // Y座標を反転（WebGLは下から上、canvasは上から下）
      const flippedY = this.canvas.height - y - 1;
      
      gl.readPixels(x, flippedY, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      
      return {
        r: pixels[0],
        g: pixels[1],
        b: pixels[2],
        a: pixels[3]
      };
    } catch (error) {
      console.error('ピクセル色の取得に失敗しました:', error);
      return null;
    }
  }

  // レンダリング後に色情報を取得
  public renderAndGetColorData(x: number = 0, y: number = 0, width?: number, height?: number): Uint8Array | null {
    // レンダリングを実行
    if (this.isRender) {
      this.renderer.render(this.mainScene, this.cameraPers);
    }
    
    // 色情報を取得
    return this.getColorData(x, y, width, height);
  }

  // 色情報をImageData形式で取得
  public getImageData(x: number = 0, y: number = 0, width?: number, height?: number): ImageData | null {
    try {
      const w = width || this.canvas.width;
      const h = height || this.canvas.height;
      
      // 2Dコンテキストを取得
      const ctx = this.canvas.getContext('2d');
      if (!ctx) {
        console.warn('2Dコンテキストを取得できませんでした');
        return null;
      }
      
      // ImageDataを取得
      return ctx.getImageData(x, y, w, h);
    } catch (error) {
      console.error('ImageDataの取得に失敗しました:', error);
      return null;
    }
  }

  constructor(opt: any = {}) {
    super(opt);

    if (opt.transparent == undefined) opt.transparent = false;

    const renderParam: any = {
      canvas: this.el,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: 'low-power',
    };

    // 透過設定
    if (opt.transparent) {
      renderParam.premultipliedAlpha = true;
      renderParam.alpha = true;
    }

    this.renderer = new WebGLRenderer(renderParam);
    this.renderer.autoClear = true;
    this.renderer.setClearColor(0xffffff, 1);

    this.mainScene = new Scene();

    this.cameraPers = this._makePersCamera();
    this._updatePersCamera(this.cameraPers, 10, 10);

    this.cameraOrth = this._makeOrthCamera();
    this._updateOrthCamera(this.cameraOrth, 10, 10);
  }

  init() {
    super.init();
  }

  protected _makePersCamera(): PerspectiveCamera {
    return new PerspectiveCamera(60, 1, 0.0001, 10000);
  }
  protected _makeOrthCamera(): OrthographicCamera {
    return new OrthographicCamera(1, 1, 1, 1);
  }

  protected _updatePersCamera(camera: PerspectiveCamera, w: number = 10, h: number = 10) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    camera.position.z = h / Math.tan((camera.fov * Math.PI) / 360) / 2;
  }

  protected _updateOrthCamera(camera: OrthographicCamera, w: number = 10, h: number = 10) {
    camera.left = -w * 0.5;
    camera.right = w * 0.5;
    camera.top = h * 0.5;
    camera.bottom = -h * 0.5;
    // camera.near = -10000
    // camera.far = 100000
    camera.near = -10000;
    camera.far = 10000;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, 1000);
    // camera.lookAt(new Vector3(0, 0, 0))
  }

  protected _update(): void {
    super._update();
  }

  protected _setUni(m: Mesh | Points, name: string, val: any): void {
    const uni = this._getUni(m);
    uni[name].value = val;
  }

  protected _getUni(mesh: any): any {
    return mesh.material.uniforms;
  }
}
