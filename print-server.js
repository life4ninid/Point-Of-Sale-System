const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Print server is running',
    timestamp: new Date().toISOString()
  });
});

// Print endpoint
app.post('/print', async (req, res) => {
  try {
    const { transaction } = req.body;
    
    if (!transaction) {
      return res.status(400).json({ 
        success: false, 
        error: 'Transaction data required' 
      });
    }
    
    // Log transaction
    console.log('Printing transaction:', transaction.id);
    
    // Try to print to thermal printer
    const printResult = await printToThermalPrinter(transaction);
    
    if (printResult.success) {
      res.json({ 
        success: true, 
        message: 'Receipt printed successfully',
        transactionId: transaction.id
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: printResult.error 
      });
    }
    
  } catch (error) {
    console.error('Print error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// List printers endpoint
app.get('/printers', (req, res) => {
  try {
    const escpos = require('escpos');
    escpos.USB = require('escpos-usb');
    
    const devices = escpos.USB.findPrinter();
    
    const printerList = devices.map((device, index) => ({
      id: index,
      vendorId: device.deviceDescriptor.idVendor,
      productId: device.deviceDescriptor.idProduct,
      manufacturer: device.deviceDescriptor.iManufacturer,
      product: device.deviceDescriptor.iProduct
    }));
    
    res.json({ 
      success: true, 
      printers: printerList 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Function to print to thermal printer
async function printToThermalPrinter(transaction) {
  return new Promise((resolve, reject) => {
    try {
      const escpos = require('escpos');
      escpos.USB = require('escpos-usb');
      
      // Find printer
      const devices = escpos.USB.findPrinter();
      
      if (devices.length === 0) {
        return resolve({ 
          success: false, 
          error: 'No USB printer found' 
        });
      }
      
      // Use first available printer
      const device = new escpos.USB(
        devices[0].deviceDescriptor.idVendor,
        devices[0].deviceDescriptor.idProduct
      );
      
      const options = { encoding: "GB18030" };
      const printer = new escpos.Printer(device, options);
      
      device.open(function(error) {
        if (error) {
          return resolve({ 
            success: false, 
            error: 'Failed to open printer: ' + error.message 
          });
        }
        
        try {
          // Header
          printer
            .font('a')
            .align('ct')
            .style('bu')
            .size(2, 2)
            .text('TOKO SERBA ADA')
            .size(1, 1)
            .text('Jl. Raya No. 123, Jakarta')
            .text('Telp: 021-12345678')
            .text('--------------------------------')
            .text('');
          
          // Transaction info
          printer
            .align('lt')
            .text(`No: ${transaction.id}`)
            .text(`Tanggal: ${new Date(transaction.date).toLocaleString('id-ID')}`)
            .text(`Kasir: Admin`)
            .text('--------------------------------')
            .text('');
          
          // Items header
          printer
            .text('Item              Qty  Harga  Total')
            .text('--------------------------------');
          
          // Items
          transaction.items.forEach(item => {
            const name = item.name.padEnd(18, ' ').substring(0, 18);
            const qty = String(item.qty).padStart(3, ' ');
            const price = formatRupiah(item.price).padStart(7, ' ');
            const total = formatRupiah(item.price * item.qty).padStart(7, ' ');
            
            printer.text(`${name}${qty} ${price} ${total}`);
          });
          
          // Totals
          printer
            .text('--------------------------------')
            .text('')
            .align('rt')
            .size(1, 1)
            .text(`Subtotal: Rp ${formatRupiah(transaction.total)}`)
            .text('')
            .size(2, 2)
            .style('b')
            .text(`TOTAL: Rp ${formatRupiah(transaction.total)}`)
            .size(1, 1)
            .style('normal')
            .text('');
          
          // Payment info
          printer.align('lt');
          
          if (transaction.paymentMethod === 'cash') {
            printer
              .text('')
              .text(`Tunai:     Rp ${formatRupiah(transaction.cashPaid)}`)
              .text(`Kembalian: Rp ${formatRupiah(transaction.change)}`)
              .text('');
          } else {
            printer
              .text('')
              .text(`Metode: ${transaction.paymentMethod.toUpperCase()}`)
              .text('');
          }
          
          // Footer
          printer
            .text('--------------------------------')
            .align('ct')
            .text('')
            .text('Terima kasih atas kunjungan Anda')
            .text('Barang yang sudah dibeli')
            .text('tidak dapat ditukar')
            .text('')
            .text('')
            .text('www.tokoserbaada.com')
            .text('')
            .text('');
          
          // Cut paper
          printer.cut();
          
          // Close
          printer.close(() => {
            resolve({ success: true });
          });
          
        } catch (printError) {
          resolve({ 
            success: false, 
            error: 'Print error: ' + printError.message 
          });
        }
      });
      
    } catch (error) {
      resolve({ 
        success: false, 
        error: error.message 
      });
    }
  });
}

// Helper function to format rupiah
function formatRupiah(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Start server
app.listen(PORT, () => {
  console.log('=================================');
  console.log('  Thermal Printer Server');
  console.log('=================================');
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  GET  /health   - Check server status`);
  console.log(`  GET  /printers - List connected printers`);
  console.log(`  POST /print    - Print receipt`);
  console.log('');
  console.log('Press Ctrl+C to stop server');
  console.log('=================================');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down print server...');
  process.exit(0);
});