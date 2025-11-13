// 图片展示项展示效果类名
const imgItemDisplayClassName = 'display'

// 获取 .img-display-page 元素
const imgDisplayPage = document.querySelector('.img-display-page')
// 获取所有的图片展示项
let imgItems = document.querySelectorAll('.img-item')

/**
 * 根据当前展示的图片项中的图片修改网页背景
 * 
 * @param {*} imgItem 当前展示的图片项
 */
const changePageBgImgByDisplayImgItem = (imgItem) => {
    imgDisplayPage.style.backgroundImage = `url(${imgItem.querySelector('img').src})`
}

/**
 * 为图片展示项添加展示效果
 * 
 * @param {*} idx 要添加展示效果的图片展示项的索引
 * @returns 
 */
const addDisplay2ImgItemHandler = (idx) => {
    if (idx < 0 || idx >= imgItems.length) return
    let imgItem = imgItems[idx]
    imgItem.classList.add(imgItemDisplayClassName)
    changePageBgImgByDisplayImgItem(imgItem)
}

// 默认展示第一个图片展示项
if (imgItems.length >= 1) {
    addDisplay2ImgItemHandler(0)
}

/**
 * 网页滚动事件处理函数
 * 
 * @returns 
 */
const docScrollHandler = () => {
    // 由于会触底更新，所以需要重新获取网页中的图片展示项
    imgItems = document.querySelectorAll('.img-item')
    if (imgItems.length <= 0) return

    // 文档滚动与可视区域
    const docScrollTop = document.body.scrollTop || document.documentElement.scrollTop
    const docVisibleHeight = document.documentElement.clientHeight
    const docVisibleMin = docScrollTop
    const docVisibleMax = docScrollTop + docVisibleHeight

    // 顶部/底部判定优化
    if (docScrollTop === 0) {
        imgItems.forEach(item => item.classList.remove(imgItemDisplayClassName))
        addDisplay2ImgItemHandler(0)
        return
    }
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
 * 事件处理函数防抖，防止短时间内事件处理函数被重复调用执行。
 * 通过定时器控制事件处理函数段时间内的执行次数，只执行一次
 * 
 * @param {*} handler 事件处理函数
 * @param {*} delay 事件触发后执行事件处理的延时
 */
const debounce = (handler, delay) => {
    // 定时器(返回的所有函数共用)
    let timer = null
    return function () {
        // 已有定时器，就清除重新创建
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
            // 调用事件处理函数
            handler.apply(this, arguments)
        }, delay)
    }
}

// 为整个网页绑定滚动事件
document.addEventListener('scroll', debounce(docScrollHandler, 100))

