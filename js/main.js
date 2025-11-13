// 图片数据列表（按序展示）
const imageDataList = [
    { id: 'img-1', src: './img/info/初遇.jpg', title: '', description: '', time: '' },
    { id: 'img-2', src: './img/info/叶塞法师塔.jpg', title: '', description: '', time: '' },
    { id: 'img-3', src: './img/info/乐园小房子.jpg', title: '', description: '', time: '' },
    { id: 'img-4', src: './img/info/灵界森林.jpg', title: '', description: '', time: '' },
    { id: 'img-5', src: './img/info/帝国.jpg', title: '', description: '', time: '' },
    { id: 'img-6', src: './img/info/开屏-雾隐都市.webp', title: '', description: '', time: '' },
    { id: 'img-7', src: './img/info/神弃双子塔.jpg', title: '', description: '', time: '' }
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
    description.textContent = imageData.description || imageData.id
    
    const time = imgItem.querySelector('.time')
    time.textContent = imageData.time || imageData.id
    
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
        
        // 创建并添加图片展示项
        const imgItem = createImgItem(imageData)
        imgItemsContainer.appendChild(imgItem)
        
        // 所有图片加载完成
        if (loadedCount === total) {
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
