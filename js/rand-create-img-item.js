// 获取图片展示项的容器
const imgItemsContainer = document.querySelector('.img-display-page__img-item-container')
// 获取页面中的图片展示项模板
const imgItemTemplate = document.querySelectorAll('.img-item')[0]

// 顺序图片列表（一次性预加载）
const imageList = [
    './img/info/初遇.jpg',
    './img/info/叶塞法师塔.jpg',
    './img/info/乐园小房子.jpg',
    './img/info/灵界森林.jpg',
    './img/info/帝国.jpg',
    './img/info/开屏-雾隐都市.webp',
    './img/info/神弃双子塔.jpg'
]

// 当前是否可以调用处理函数 —— genImgItems
// 是否正在加载（占位用于兼容原逻辑，可扩展）
let isLoading = false

// 图片加载中
const imgLoading = document.querySelector('.img-display-page__loading')
// 没有更多
const notMore = document.querySelector('.img-display-page__not-more')

/**
 * 一次性预加载全部图片并加入页面
 */
const preloadAllImages = () => {
    if (isLoading) return
    isLoading = true
    imgLoading.style.display = 'flex'
    notMore.style.display = 'none'
    // 清空容器，移除占位模板项，实现整体上移一位
    imgItemsContainer.innerHTML = ''
    let loadedCnt = 0
    const total = imageList.length
    imageList.forEach(src => {
        const tempImg = new Image()
        tempImg.onload = () => handleFinish(tempImg, src)
        tempImg.onerror = () => handleFinish(null, src)
        tempImg.src = src
    })
    function handleFinish(imgObj, src) {
        // 克隆模板
        let imgItem_clone = imgItemTemplate.cloneNode(true)
        let img = imgItem_clone.querySelector('img')
        if (imgObj) {
            img.src = src
        } else {
            console.log(src + ' 加载失败，用占位图替换')
            img.src = './assets/img-01.jpg'
        }
        imgItemsContainer.appendChild(imgItem_clone)
        loadedCnt++
        if (loadedCnt === total) {
            // 全部完成
            imgLoading.style.display = 'none'
            notMore.style.display = 'flex'
            isLoading = false
            // 触发一次滚动事件让展示逻辑刷新
            document.dispatchEvent(new Event('scroll'))
        }
    }
}

// 不再需要节流与滚动触发，保留防抖可选（当前未使用）

/**
 * 事件处理函数防抖，防止短时间内事件处理函数被重复调用执行。
 * 通过定时器控制事件处理函数段时间内的执行次数，只执行一次
 * 
 * @param {*} handler 事件处理函数
 * @param {*} delay 事件触发后执行事件处理的延时
 */
const debounce2 = (handler, delay) => {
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

// 一次性预加载全部图片
preloadAllImages()

// 绑定滚动事件
window.addEventListener('scroll', debounce2(() => {
    // 页面向上滚动的距离
    let docScrollTop = document.body.scrollTop || document.documentElement.scrollTop
    // document.documentElement.clientHeight 网页文档可视区域的高度
    // docVisibleMax 当前浏览器可视区域的底边在网页文档高度的什么位置
    let docVisibleMax = document.documentElement.clientHeight + docScrollTop
    // 如果要滚动到页面底部
    // document.body.clientHeight 网页文档高度
    if (docVisibleMax + 200 >= document.body.clientHeight) {
        // 生成图片展示项
        throttle(genImgItems)
    }
}, 100))