// 图片数据列表（按序展示）
const imageDataList = [
    { id: 'img-1', src: './img/info/初遇.jpg', title: '初遇', description: '琴宁岛的下午两点钟，阳光最热烈的时候，我和站在面前的男生，因为久别重逢，一同微笑起来。', time: '2020', link: '../pages/xianDai/xianDai.html' },
    { id: 'img-2', src: './img/info/叶塞法师塔.jpg', title: '叶塞大陆', description: '大概，世事往往不能尽如人意<br>于是，我们只能对着天空许下愿望<br>这小小的心愿就像星星<br>它点亮属于我们彼此的小奇迹', time: '2020', link: '#' },
    { id: 'img-3', src: './img/info/乐园小房子.jpg', title: '乐园', description: '我走了很远，穿越星系，也踏过乐园中一寸又一寸土地。我曾以为，我所有的行走，是为了让乐园重生。<br>而现在，我终于明白了，我真正的归途，是走到他面前。', time: '2021', link: '#' },
    { id: 'img-4', src: './img/info/灵界森林.jpg', title: '灵界', description: '我曾听人说，在某个文明的语言中，<br>银河被冠以鹿跃的名字。<br>而那一夜，鹿灵就在我面前越过生死的界限，<br>化作照映天地的漫漫星河。<br>如今生机在灵界毁败的遗迹中苏醒，<br>星河汇流之下，数不尽的草叶复生，花影摇荡。<br>我站在此处，就如同被星辉与春日环拥。', time: '2021', link: '#' },
    { id: 'img-5', src: './img/info/帝国.jpg', title: '帝国', description: '星之提督站在那里，缓缓偏首望来一眼。<br>眼中浮现的笑意如同雪底春风，划过他的眉梢、唇畔。', time: '2022', link: '#' },
    { id: 'img-6', src: './img/info/开屏-雾隐都市.webp', title: '雾隐都市', description: '就如他灵火印记的形状一般——<br>他的本性便是那盏提灯，总是默默燃烧照耀他人。<br>世事之艰险或许会迫使他如萤火般委身夜色，但身披的光华永远不灭。<br>"即便坠于污泥，光也依然有回归苍穹的本心。"', time: '2023', link: '#' },
    { id: 'img-7', src: './img/info/神弃双子塔.jpg', title: '神弃之地', description: '这片与世隔绝的山林，是我曾休憩的理想乡<br>我终将离开此地，与春日和烛火一同<br>有人似海岸送船只远航，如在夜路赠一肩星光<br>无法回头，誓达彼岸', time: '2024', link: '#' }
]

// 图片展示项展示效果类名
const imgItemDisplayClassName = 'display'

// 获取 .img-display-page 元素
const imgDisplayPage = document.querySelector('.img-display-page')
// 获取图片展示项的容器
const imgItemsContainer = document.querySelector('.img-display-page__img-item-container')
// 获取页面中的图片展示项模板
const imgItemTemplate = document.querySelector('.img-item')
// 图片加载中提示
const imgLoading = document.querySelector('.img-display-page__loading')
// 没有更多提示
const notMore = document.querySelector('.img-display-page__not-more')

// 所有图片展示项
let imgItems = []

/**
 * 根据当前展示的图片项中的图片修改网页背景
 * 
 * @param {HTMLElement} imgItem 当前展示的图片项
 */
const changePageBgImgByDisplayImgItem = (imgItem) => {
    const imgSrc = imgItem.querySelector('img').src
    imgDisplayPage.style.backgroundImage = `url(${imgSrc})`
}

/**
 * 为图片展示项添加展示效果
 * 
 * @param {number} idx 要添加展示效果的图片展示项的索引
 */
const addDisplay2ImgItemHandler = (idx) => {
    if (idx < 0 || idx >= imgItems.length) return
    const imgItem = imgItems[idx]
    imgItem.classList.add(imgItemDisplayClassName)
    changePageBgImgByDisplayImgItem(imgItem)
}

/**
 * 创建图片展示项
 * 
 * @param {Object} imageData 图片数据对象
 * @returns {HTMLElement} 克隆的图片展示项元素
 */
const createImgItem = (imageData) => {
    const imgItem = imgItemTemplate.cloneNode(true)
    imgItem.setAttribute('data-id', imageData.id)
    
    const img = imgItem.querySelector('img')
    img.src = imageData.src
    img.alt = imageData.title || imageData.id
    
    const title = imgItem.querySelector('.title')
    title.textContent = imageData.title || imageData.id

    const description = imgItem.querySelector('.description')
    description.innerHTML = imageData.description || imageData.id

    const time = imgItem.querySelector('.time')
    time.textContent = imageData.time || imageData.id

    const content = imgItem.querySelector('.content')
    if (content) {
        const link = document.createElement('a')
        link.className = 'img-item__link'
        link.href = imageData.link || '#'

        while (content.firstChild) {
            link.appendChild(content.firstChild)
        }

        content.appendChild(link)
    }
    
    return imgItem
}

/**
 * 预加载并渲染所有图片
 */
const loadAndRenderImages = () => {
    imgLoading.style.display = 'flex'
    notMore.style.display = 'none'
    
    // 清空容器
    imgItemsContainer.innerHTML = ''
    
    let loadedCount = 0
    const total = imageDataList.length
    // 用于存储已加载的图片项，保持顺序
    const loadedItems = new Array(total).fill(null)
    
    // 预加载所有图片
    imageDataList.forEach((imageData, index) => {
        const tempImg = new Image()
        
        tempImg.onload = () => handleImageLoaded(imageData, index)
        tempImg.onerror = () => {
            console.error(`图片加载失败: ${imageData.src}`)
            handleImageLoaded(imageData, index)
        }
        
        tempImg.src = imageData.src
    })
    
    function handleImageLoaded(imageData, index) {
        loadedCount++
        
        // 创建图片展示项并存储在对应位置
        const imgItem = createImgItem(imageData)
        loadedItems[index] = imgItem
        
        // 所有图片加载完成后，按顺序添加到DOM
        if (loadedCount === total) {
            // 按顺序添加所有图片展示项
            loadedItems.forEach(item => {
                if (item) {
                    imgItemsContainer.appendChild(item)
                }
            })
            
            imgLoading.style.display = 'none'
            notMore.style.display = 'flex'
            
            // 更新图片展示项列表
            imgItems = document.querySelectorAll('.img-item')
            
            // 默认展示第一个图片展示项
            if (imgItems.length > 0) {
                addDisplay2ImgItemHandler(0)
            }
        }
    }
}

/**
 * 网页滚动事件处理函数
 */
const docScrollHandler = () => {
    if (imgItems.length <= 0) return

    // 文档滚动与可视区域
    const docScrollTop = document.body.scrollTop || document.documentElement.scrollTop
    const docVisibleHeight = document.documentElement.clientHeight
    const docVisibleMin = docScrollTop
    const docVisibleMax = docScrollTop + docVisibleHeight

    // 顶部优化：滚动到顶部时显示第一张
    if (docScrollTop === 0) {
        imgItems.forEach(item => item.classList.remove(imgItemDisplayClassName))
        addDisplay2ImgItemHandler(0)
        return
    }
    
    // 底部优化：滚动到底部时显示最后一张
    if (Math.ceil(docVisibleMax) >= document.body.clientHeight) {
        imgItems.forEach(item => item.classList.remove(imgItemDisplayClassName))
        addDisplay2ImgItemHandler(imgItems.length - 1)
        return
    }

    // 清除所有展示效果
    imgItems.forEach(item => item.classList.remove(imgItemDisplayClassName))

    // 找到中心点最接近窗口中央的图片
    const docVisibleCenter = (docVisibleMin + docVisibleMax) / 2
    let targetIdx = 0
    let minDistance = Infinity
    
    imgItems.forEach((item, idx) => {
        const itemDocMin = item.offsetTop
        const itemCenter = itemDocMin + item.offsetHeight / 2
        const distance = Math.abs(itemCenter - docVisibleCenter)
        
        if (distance < minDistance) {
            minDistance = distance
            targetIdx = idx
        }
    })

    addDisplay2ImgItemHandler(targetIdx)
}

/**
 * 事件处理函数防抖
 * 
 * @param {Function} handler 事件处理函数
 * @param {number} delay 延迟时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
const debounce = (handler, delay) => {
    let timer = null
    return function () {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
            handler.apply(this, arguments)
        }, delay)
    }
}

// 初始化：加载并渲染所有图片
loadAndRenderImages()

// 绑定滚动事件
document.addEventListener('scroll', debounce(docScrollHandler, 100))
