Page({
  data: {
    expression: '',
    result: '0',
    bracketOpen: false
  },

  onNumber(e) {
    const num = e.currentTarget.dataset.num
    const { expression } = this.data
    this.setData({
      expression: expression + num
    })
  },

  onOperator(e) {
    const op = e.currentTarget.dataset.op
    const { expression } = this.data
    this.setData({
      expression: expression + op
    })
  },

  onFunc(e) {
    const func = e.currentTarget.dataset.func
    const { expression, bracketOpen } = this.data
    let newExpression = expression
    
    switch(func) {
      case 'sin':
      case 'cos':
      case 'tan':
      case 'log':
      case 'ln':
      case 'sqrt':
        newExpression += func + '('
        this.setData({ bracketOpen: true })
        break
      case 'pow':
        newExpression += '^'
        break
      case 'pi':
        newExpression += '3.14159265359'
        break
      case 'bracket':
        if (bracketOpen) {
          newExpression += ')'
          this.setData({ bracketOpen: false })
        } else {
          newExpression += '('
          this.setData({ bracketOpen: true })
        }
        break
    }
    
    this.setData({ expression: newExpression })
  },

  onClear() {
    this.setData({
      expression: '',
      result: '0',
      bracketOpen: false
    })
  },

  onBackspace() {
    const { expression } = this.data
    if (expression.length > 0) {
      const newExpr = expression.slice(0, -1)
      // 更新括号状态
      const openCount = (newExpr.match(/\(/g) || []).length
      const closeCount = (newExpr.match(/\)/g) || []).length
      this.setData({
        expression: newExpr,
        bracketOpen: openCount > closeCount
      })
    }
  },

  onCalculate() {
    let { expression, bracketOpen } = this.data
    if (!expression) return
    
    try {
      // 自动补全括号
      if (bracketOpen) {
        expression += ')'
      }
      
      // 替换显示符号为计算符号
      expression = expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
      
      console.log('计算表达式:', expression)
      
      // 使用安全的表达式计算器
      const result = this.calculate(expression)
      
      this.setData({
        result: this.formatResult(result),
        expression: '',
        bracketOpen: false
      })
    } catch (error) {
      console.error('计算错误:', error)
      this.setData({
        result: '错误'
      })
    }
  },

  // 安全的表达式计算器（替代 eval）
  calculate(expr) {
    // 预处理表达式
    expr = expr.replace(/\s/g, '')
    
    // 处理科学函数
    // sin(30) -> 计算 sin(30度)
    expr = expr.replace(/sin\(([^()]+)\)/g, (match, p1) => {
      const val = this.calculate(p1)
      return Math.sin(val * Math.PI / 180)
    })
    
    expr = expr.replace(/cos\(([^()]+)\)/g, (match, p1) => {
      const val = this.calculate(p1)
      return Math.cos(val * Math.PI / 180)
    })
    
    expr = expr.replace(/tan\(([^()]+)\)/g, (match, p1) => {
      const val = this.calculate(p1)
      return Math.tan(val * Math.PI / 180)
    })
    
    expr = expr.replace(/sqrt\(([^()]+)\)/g, (match, p1) => {
      const val = this.calculate(p1)
      return Math.sqrt(val)
    })
    
    expr = expr.replace(/log\(([^()]+)\)/g, (match, p1) => {
      const val = this.calculate(p1)
      return Math.log10(val)
    })
    
    expr = expr.replace(/ln\(([^()]+)\)/g, (match, p1) => {
      const val = this.calculate(p1)
      return Math.log(val)
    })
    
    // 现在处理括号内的表达式
    while (expr.includes('(')) {
      expr = expr.replace(/\(([^()]+)\)/g, (match, p1) => {
        return this.calculateBasic(p1)
      })
    }
    
    return this.calculateBasic(expr)
  },

  // 计算没有括号的表达式
  calculateBasic(expr) {
    // 处理幂运算 ^
    while (expr.includes('^')) {
      expr = expr.replace(/(-?\d+\.?\d*)\^(-?\d+\.?\d*)/, (match, base, exp) => {
        return Math.pow(parseFloat(base), parseFloat(exp))
      })
    }
    
    // 处理乘除和取模
    while (/[*/%]/.test(expr)) {
      const match = expr.match(/(-?\d+\.?\d*)([*/])(-?\d+\.?\d*)/)
      if (!match) break
      
      const [, left, op, right] = match
      let result
      switch(op) {
        case '*': result = parseFloat(left) * parseFloat(right); break
        case '/': result = parseFloat(left) / parseFloat(right); break
        case '%': result = parseFloat(left) % parseFloat(right); break
      }
      expr = expr.replace(match[0], result)
    }
    
    // 处理加减
    const tokens = expr.match(/-?\d+\.?\d*/g)
    if (!tokens) return 0
    
    return tokens.reduce((sum, val) => sum + parseFloat(val), 0)
  },

  formatResult(num) {
    if (!isFinite(num)) return '错误'
    if (Number.isInteger(num)) return num.toString()
    return num.toFixed(8).replace(/\.?0+$/, '')
  }
})
