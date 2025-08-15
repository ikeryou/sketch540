export interface SVGFilterOptions {
  id?: string;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
}

export interface GaussianBlurOptions {
  stdDeviation?: number;
  edgeMode?: 'duplicate' | 'wrap' | 'none';
}

export interface ColorMatrixOptions {
  type?: 'matrix' | 'saturate' | 'hueRotate' | 'luminanceToAlpha';
  values?: string | number[];
}

export interface MorphologyOptions {
  operator?: 'erode' | 'dilate';
  radius?: number;
}

export class SVGFilter {
  private _svg: SVGElement;
  private _defs: SVGDefsElement;
  private _filter: SVGFilterElement;
  private _id: string;

  constructor(options: SVGFilterOptions = {}) {
    this._id = options.id || `filter-${Math.random().toString(36).substr(2, 9)}`;
    
    // SVG要素を作成
    this._svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this._svg.setAttribute('width', (options.width || 100).toString());
    this._svg.setAttribute('height', (options.height || 100).toString());
    this._svg.setAttribute('x', (options.x || 0).toString());
    this._svg.setAttribute('y', (options.y || 0).toString());
    
    // defs要素を作成
    this._defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    this._svg.appendChild(this._defs);
    
    // filter要素を作成
    this._filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    this._filter.setAttribute('id', this._id);
    this._defs.appendChild(this._filter);
  }

  /**
   * ガウスぼかしフィルターを追加
   */
  addGaussianBlur(options: GaussianBlurOptions = {}): SVGFilter {
    const blur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    blur.setAttribute('stdDeviation', (options.stdDeviation || 2).toString());
    if (options.edgeMode) {
      blur.setAttribute('edgeMode', options.edgeMode);
    }
    this._filter.appendChild(blur);
    return this;
  }

  /**
   * 色行列フィルターを追加
   */
  addColorMatrix(options: ColorMatrixOptions = {}): SVGFilter {
    const colorMatrix = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix');
    
    if (options.type) {
      colorMatrix.setAttribute('type', options.type);
    }
    
    if (options.values) {
      if (Array.isArray(options.values)) {
        colorMatrix.setAttribute('values', options.values.join(' '));
      } else {
        colorMatrix.setAttribute('values', options.values);
      }
    }
    
    this._filter.appendChild(colorMatrix);
    return this;
  }

  /**
   * モルフォロジーフィルターを追加（収縮・膨張）
   */
  addMorphology(options: MorphologyOptions = {}): SVGFilter {
    const morphology = document.createElementNS('http://www.w3.org/2000/svg', 'feMorphology');
    morphology.setAttribute('operator', options.operator || 'erode');
    morphology.setAttribute('radius', (options.radius || 1).toString());
    this._filter.appendChild(morphology);
    return this;
  }

  /**
   * オフセットフィルターを追加
   */
  addOffset(dx: number = 0, dy: number = 0): SVGFilter {
    const offset = document.createElementNS('http://www.w3.org/2000/svg', 'feOffset');
    offset.setAttribute('dx', dx.toString());
    offset.setAttribute('dy', dy.toString());
    this._filter.appendChild(offset);
    return this;
  }

  /**
   * 合成フィルターを追加
   */
  addComposite(operator: 'over' | 'in' | 'out' | 'atop' | 'xor' | 'arithmetic' = 'over', 
               k1?: number, k2?: number, k3?: number, k4?: number): SVGFilter {
    const composite = document.createElementNS('http://www.w3.org/2000/svg', 'feComposite');
    composite.setAttribute('operator', operator);
    
    if (operator === 'arithmetic' && k1 !== undefined) {
      composite.setAttribute('k1', k1.toString());
      if (k2 !== undefined) composite.setAttribute('k2', k2.toString());
      if (k3 !== undefined) composite.setAttribute('k3', k3.toString());
      if (k4 !== undefined) composite.setAttribute('k4', k4.toString());
    }
    
    this._filter.appendChild(composite);
    return this;
  }

  /**
   * タービュランスフィルターを追加
   */
  addTurbulence(baseFrequency: number = 0.05, numOctaves: number = 1, 
                seed: number = 1, stitchTiles: 'stitch' | 'noStitch' = 'noStitch'): SVGFilter {
    const turbulence = document.createElementNS('http://www.w3.org/2000/svg', 'feTurbulence');
    turbulence.setAttribute('baseFrequency', baseFrequency.toString());
    turbulence.setAttribute('numOctaves', numOctaves.toString());
    turbulence.setAttribute('seed', seed.toString());
    turbulence.setAttribute('stitchTiles', stitchTiles);
    this._filter.appendChild(turbulence);
    return this;
  }

  /**
   * ディスプレイスメントマップフィルターを追加
   */
  addDisplacementMap(scale: number = 1, xChannelSelector: 'R' | 'G' | 'B' | 'A' = 'R', 
                    yChannelSelector: 'R' | 'G' | 'B' | 'A' = 'G'): SVGFilter {
    const displacement = document.createElementNS('http://www.w3.org/2000/svg', 'feDisplacementMap');
    displacement.setAttribute('scale', scale.toString());
    displacement.setAttribute('xChannelSelector', xChannelSelector);
    displacement.setAttribute('yChannelSelector', yChannelSelector);
    this._filter.appendChild(displacement);
    return this;
  }

  /**
   * 光源フィルターを追加
   */
  addLighting(lightType: 'feDistantLight' | 'fePointLight' | 'feSpotLight', 
              options: any = {}): SVGFilter {
    const lighting = document.createElementNS('http://www.w3.org/2000/svg', 'feSpecularLighting');
    
    if (options.surfaceScale !== undefined) {
      lighting.setAttribute('surfaceScale', options.surfaceScale.toString());
    }
    if (options.specularConstant !== undefined) {
      lighting.setAttribute('specularConstant', options.specularConstant.toString());
    }
    if (options.specularExponent !== undefined) {
      lighting.setAttribute('specularExponent', options.specularExponent.toString());
    }
    
    this._filter.appendChild(lighting);
    
    // 光源を追加
    const light = document.createElementNS('http://www.w3.org/2000/svg', lightType);
    for (const [key, value] of Object.entries(options)) {
      if (key !== 'surfaceScale' && key !== 'specularConstant' && key !== 'specularExponent') {
        light.setAttribute(key, String(value));
      }
    }
    lighting.appendChild(light);
    
    return this;
  }

  /**
   * フィルターをDOMに追加
   */
  appendTo(parent: HTMLElement | SVGElement): SVGFilter {
    parent.appendChild(this._svg);
    return this;
  }

  /**
   * フィルターIDを取得
   */
  getId(): string {
    return this._id;
  }

  /**
   * フィルターURLを取得
   */
  getUrl(): string {
    return `url(#${this._id})`;
  }

  /**
   * 要素にフィルターを適用
   */
  applyTo(element: HTMLElement | SVGElement): void {
    if (element instanceof SVGElement) {
      element.setAttribute('filter', this.getUrl());
    } else {
      element.style.filter = this.getUrl();
    }
  }

  /**
   * フィルターを削除
   */
  remove(): void {
    if (this._svg.parentNode) {
      this._svg.parentNode.removeChild(this._svg);
    }
  }

  /**
   * プリセットフィルターを作成
   */
  static createBlur(radius: number = 2): SVGFilter {
    return new SVGFilter().addGaussianBlur({ stdDeviation: radius });
  }

  static createShadow(dx: number = 2, dy: number = 2, blur: number = 2, color: string = 'rgba(0,0,0,0.3)'): SVGFilter {
    return new SVGFilter()
      .addOffset(dx, dy)
      .addGaussianBlur({ stdDeviation: blur })
      .addColorMatrix({ 
        type: 'matrix', 
        values: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.3 0' 
      });
  }

  static createGlow(radius: number = 5, color: string = '#ffff00'): SVGFilter {
    return new SVGFilter()
      .addGaussianBlur({ stdDeviation: radius })
      .addColorMatrix({ 
        type: 'matrix', 
        values: '1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0' 
      });
  }
} 