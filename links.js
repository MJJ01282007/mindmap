// 在思维导图里画连接线：根 → 三个分支
window.addEventListener('load', function () {
  var svg = document.getElementById('links');
  var rootNode = document.querySelector('.root > .node');
  var cols = Array.prototype.slice.call(document.querySelectorAll('.row.branches > .col > .node'));

  var rb = rootNode.getBoundingClientRect();
  var W = document.documentElement.scrollWidth;
  var H = document.documentElement.scrollHeight;
  var NS = 'http://www.w3.org/2000/svg';
  svg.setAttribute('width', W);
  svg.setAttribute('height', H);
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.style.width = W + 'px';
  svg.style.height = H + 'px';

  function line(x1, y1, x2, y2, color) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2);
    p.setAttribute('stroke', color);
    p.setAttribute('stroke-width', '2');
    p.setAttribute('fill', 'none');
    svg.appendChild(p);
  }

  var cx = rb.left + rb.width / 2;
  var topY = rb.bottom;
  var busY = topY + 32;

  var colors = ['#f0883e', '#3fb950', '#a371f7'];
  var centers = [];
  cols.forEach(function (n, i) {
    var b = n.getBoundingClientRect();
    centers.push(b.left + b.width / 2);
  });

  var minX = Math.min.apply(null, centers);
  var maxX = Math.max.apply(null, centers);

  // 根往下到总线
  line(cx, topY, cx, busY, '#58a6ff');
  // 总线
  line(minX, busY, maxX, busY, '#30363d');
  // 每个分支
  cols.forEach(function (n, i) {
    var b = n.getBoundingClientRect();
    var x = b.left + b.width / 2;
    line(x, busY, x, b.top, colors[i] || '#30363d');
  });

  document.body.setAttribute('data-linked', '1');
});
